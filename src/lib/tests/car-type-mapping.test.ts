import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import Papa from 'papaparse';

type MappingRow = { Car_Type: string; Category: string };
type CarRow = { 'Car Type': string };

function findMissingOrDuplicateMappings(
	carTypes: string[],
	mappings: MappingRow[]
): string[] {
	const counts = new Map<string, number>();
	for (const { Car_Type } of mappings) {
		counts.set(Car_Type, (counts.get(Car_Type) ?? 0) + 1);
	}
	return [...new Set(carTypes)].filter((type) => counts.get(type) !== 1);
}

describe('car type mapping data', () => {
	const cars = Papa.parse<CarRow>(readFileSync('static/data/cars.csv', 'utf8'), {
		header: true,
		skipEmptyLines: true
	}).data;
	const mappings = Papa.parse<MappingRow>(
		readFileSync('static/data/car_type_mapping.csv', 'utf8'),
		{ header: true, skipEmptyLines: true }
	).data;

	it('maps every distinct current car type exactly once', () => {
		const carTypes = cars.map((car) => car['Car Type']);
		expect(findMissingOrDuplicateMappings(carTypes, mappings)).toEqual([]);
	});

	it('detects duplicate entries for a car type', () => {
		const duplicateMappings = [
			{ Car_Type: 'Coupe', Category: 'Cars' },
			{ Car_Type: 'Coupe', Category: 'Sports Cars' }
		];
		expect(findMissingOrDuplicateMappings(['Coupe'], duplicateMappings)).toEqual(['Coupe']);
	});
});
