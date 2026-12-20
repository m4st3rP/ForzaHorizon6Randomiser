/// <reference path="./jsdom.d.ts" />
import { JSDOM } from 'jsdom';
import fs from 'node:fs';
import path from 'node:path';
import Papa from 'papaparse';
import { fileURLToPath } from 'node:url';

const SOURCE_URL = 'https://forza.net/fh6cars';
const HEADERS = ['Make', 'Car Name', 'Car Type', 'Car Class', 'Country', 'Collection', 'Add-Ons'];
const MIN_CARS = 100;

export function parseCars(html: string, existingCount = MIN_CARS): { csv: string; date: string } {
	const document = new JSDOM(html).window.document;
	const table = document.querySelector('table');
	if (!table) throw new Error('Could not find car table on the page');
	const headers = Array.from(table.querySelectorAll('thead th'), (cell) => cell.textContent?.trim() ?? '');
	if (headers.length !== HEADERS.length || headers.some((header, i) => header !== HEADERS[i])) {
		throw new Error('Car table headers do not match the expected layout');
	}
	const rows = Array.from(table.querySelectorAll('tbody tr'));
	const cars = rows.map((row) => {
		const cells = Array.from(row.querySelectorAll('td'));
		if (cells.length !== HEADERS.length) throw new Error('Car table contains a malformed row');
		const values = cells.map((cell) => cell.textContent?.trim() ?? '');
		if (values.slice(0, 5).some((value) => !value)) throw new Error('Car table row is missing a required field');
		return Object.fromEntries(HEADERS.map((header, i) => [header, values[i]]));
	});
	const minimum = Math.max(MIN_CARS, Math.floor(existingCount * 0.8));
	if (cars.length < minimum) throw new Error(`Suspiciously incomplete car list: ${cars.length} rows (minimum ${minimum})`);
	const csv = Papa.unparse(cars, { columns: HEADERS, newline: '\n' }) + '\n';
	const updated = document.body.textContent?.match(/Updated\s+(\d{1,2}\s+[A-Za-z]+\s+\d{4}|[A-Za-z]+\s+\d{4})/);
	const dateText = updated?.[1] ?? '';
	const parsed = dateText && new Date(`${/^\d/.test(dateText) ? dateText : `1 ${dateText}`} UTC`);
	const date = parsed && !Number.isNaN(parsed.getTime())
		? parsed.toISOString().slice(0, /^\d/.test(dateText) ? 10 : 7)
		: '';
	return { csv, date };
}

export function getExistingCarCount(csv: string): number {
	const parsed = Papa.parse<Record<string, string>>(csv, { header: true, skipEmptyLines: true });
	if (parsed.errors.length) throw new Error('Existing car CSV is malformed');
	if (JSON.stringify(parsed.meta.fields) !== JSON.stringify(HEADERS)) {
		throw new Error('Existing car CSV headers do not match the expected layout');
	}
	if (parsed.data.some((car) => HEADERS.slice(0, 5).some((field) => !car[field]?.trim()))) {
		throw new Error('Existing car CSV contains a row with missing required fields');
	}
	return parsed.data.length;
}

/** Stage both files before replacing either, and restore originals if a replacement fails. */
export function writeOutputs(directory: string, csv: string, nextDate = ''): void {
	const csvPath = path.join(directory, 'cars.csv');
	const datePath = path.join(directory, 'data_date.txt');
	const oldCsv = fs.readFileSync(csvPath, 'utf8');
	const oldDate = fs.readFileSync(datePath, 'utf8').trim();
	const date = nextDate.trim() || new Date().toISOString().slice(0, 10);
	if (csv === oldCsv && date === oldDate) return;
	const staged = [csvPath, datePath].map((target, i) => {
		const temp = `${target}.${process.pid}.tmp`;
		fs.writeFileSync(temp, i === 0 ? csv : date, 'utf8');
		return { target, temp };
	});
	try {
		for (const file of staged) fs.renameSync(file.temp, file.target);
	} catch (error) {
		fs.writeFileSync(csvPath, oldCsv, 'utf8');
		fs.writeFileSync(datePath, oldDate, 'utf8');
		throw error;
	} finally {
		for (const file of staged) if (fs.existsSync(file.temp)) fs.unlinkSync(file.temp);
	}
}

export async function updateCars(
	fetcher: typeof fetch = fetch,
	directory = path.resolve('static/data'),
	runDate = new Date().toISOString().slice(0, 10)
): Promise<void> {
	const existingCsv = fs.readFileSync(path.join(directory, 'cars.csv'), 'utf8');
	const existingCount = getExistingCarCount(existingCsv);
	const response = await fetcher(SOURCE_URL);
	if (!response.ok) throw new Error(`Car data request failed: HTTP ${response.status}`);
	const { csv } = parseCars(await response.text(), existingCount);
	writeOutputs(directory, csv, runDate);
}

const scriptPath = fileURLToPath(import.meta.url);
const isDirectExecution = Boolean(
	process.argv[1] &&
		(path.resolve(process.argv[1]) === scriptPath ||
			(/vite-node/.test(path.basename(process.argv[1])) &&
				process.argv.slice(2).some((arg) => !arg.startsWith('-') && path.resolve(arg) === scriptPath)))
);

if (isDirectExecution) {
	updateCars(fetch, process.env.CARS_DATA_DIR ? path.resolve(process.env.CARS_DATA_DIR) : path.resolve('static/data'))
		.then(() => console.log('Car data validated and updated.')).catch((error: unknown) => {
		console.error('Error updating cars:', error);
		process.exitCode = 1;
	});
}
