import { afterEach, describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { getExistingCarCount, parseCars, updateCars, writeOutputs } from '../../../scripts/update-cars';

const row = (n: number) => `<tr><td>Make ${n}</td><td>Car ${n}</td><td>Type</td><td>100 D</td><td>Japan</td><td>Autoshow</td><td></td></tr>`;
const fixture = (count = 101) => `<p>Updated 5 Dec 2026</p><table><thead><tr>${['Make','Car Name','Car Type','Car Class','Country','Collection','Add-Ons'].map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${Array.from({ length: count }, (_, i) => row(i)).join('')}</tbody></table>`;
let dir: string;
afterEach(() => { if (dir) fs.rmSync(dir, { recursive: true, force: true }); });
function files() {
	dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cars-'));
	fs.writeFileSync(path.join(dir, 'cars.csv'), parseCars(fixture()).csv);
	fs.writeFileSync(path.join(dir, 'data_date.txt'), '2026-01-01');
	return dir;
}

describe('car updater', () => {
	it('parses valid fixture and writes stable data', () => {
		const result = parseCars(fixture());
		expect(result.csv.split('\n')).toHaveLength(103);
		expect(result.date).toBe('2026-12-05');
		expect(parseCars(fixture().replace('Updated 5 Dec 2026', 'Updated November 2026')).date).toBe('2026-11');
		const folder = files();
		writeOutputs(folder, result.csv, result.date);
		const first = fs.readFileSync(path.join(folder, 'cars.csv'), 'utf8');
		writeOutputs(folder, result.csv, result.date);
		expect(fs.readFileSync(path.join(folder, 'cars.csv'), 'utf8')).toBe(first);
	});

	it('rejects broken layout, malformed rows, and suspiciously short lists', () => {
		expect(() => parseCars('<table><tbody></tbody></table>')).toThrow(/headers/);
		expect(() => parseCars(fixture(100).replace(row(0), '<tr><td>broken</td></tr>'))).toThrow(/malformed/);
		expect(() => parseCars(fixture(99))).toThrow(/incomplete/);
	});

	it('rejects HTTP errors without touching existing files', async () => {
		const folder = files();
		const before = fs.readFileSync(path.join(folder, 'cars.csv'), 'utf8');
		await expect(updateCars(async () => new Response('', { status: 503 }), folder)).rejects.toThrow(/HTTP 503/);
		expect(fs.readFileSync(path.join(folder, 'cars.csv'), 'utf8')).toBe(before);
	});

	it('uses the existing CSV row count to reject a truncated response above 100 rows', async () => {
		const folder = files();
		const existing = parseCars(fixture(500)).csv;
		fs.writeFileSync(path.join(folder, 'cars.csv'), existing);
		expect(getExistingCarCount(existing)).toBe(500);
		const before = fs.readFileSync(path.join(folder, 'cars.csv'), 'utf8');
		await expect(updateCars(async () => new Response(fixture(399)), folder)).rejects.toThrow(/minimum 400/);
		expect(fs.readFileSync(path.join(folder, 'cars.csv'), 'utf8')).toBe(before);
		expect(fs.readFileSync(path.join(folder, 'data_date.txt'), 'utf8')).toBe('2026-01-01');
	});

	it('runs the package script entrypoint with mocked fetch and an isolated output directory', () => {
		const folder = files();
		const fixturePath = path.join(folder, 'source.html');
		const preloadPath = path.join(folder, 'mock-fetch.mjs');
		fs.writeFileSync(fixturePath, fixture());
		fs.writeFileSync(preloadPath, `
			import fs from 'node:fs';
			globalThis.fetch = async () => new Response(fs.readFileSync(process.env.CARS_FIXTURE_FILE, 'utf8'));
		`);
		const beforeCars = fs.readFileSync(path.join(folder, 'cars.csv'), 'utf8');
		const today = new Date().toISOString().slice(0, 10);
		const repo = path.resolve('.');
		let runner = 'pnpm';
		try {
			execFileSync(process.platform === 'win32' ? 'where' : 'which', ['pnpm'], { stdio: 'ignore' });
		} catch {
			runner = 'npm';
		}
		const command = process.platform === 'win32' ? (process.env.ComSpec ?? 'cmd.exe') : runner;
		const args = process.platform === 'win32' ? ['/d', '/s', '/c', `${runner} run update-cars`] : ['run', 'update-cars'];
		execFileSync(command, args, {
			cwd: repo,
			env: {
				...process.env,
				CARS_DATA_DIR: folder,
				CARS_FIXTURE_FILE: fixturePath,
				NODE_OPTIONS: `${process.env.NODE_OPTIONS ?? ''} --import=${pathToFileURL(preloadPath).href}`.trim()
			},
			stdio: 'pipe'
		});
		expect(fs.readFileSync(path.join(folder, 'cars.csv'), 'utf8')).toBe(beforeCars);
		expect(fs.readFileSync(path.join(folder, 'data_date.txt'), 'utf8')).toBe(today);
	});

	it('updates data_date.txt even when car data is unchanged and skips rewriting when already current', () => {
		const folder = files();
		fs.writeFileSync(path.join(folder, 'cars.csv'), 'same');
		fs.writeFileSync(path.join(folder, 'data_date.txt'), '2026-01-01');
		const today = new Date().toISOString().slice(0, 10);
		writeOutputs(folder, 'same', '');
		expect(fs.readFileSync(path.join(folder, 'data_date.txt'), 'utf8')).toBe(today);

		const rename = vi.spyOn(fs, 'renameSync');
		writeOutputs(folder, 'same', today);
		expect(rename).not.toHaveBeenCalled();
		rename.mockRestore();
	});
});
