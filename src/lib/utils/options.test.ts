import { describe, expect, it } from 'vitest';
import { deriveOptions } from './options';
import { translateDataValue } from '../i18n';

describe('derived acceptance options', () => {
	const cars = [{
		Make: 'Maker', 'Car Name': 'Car', 'Car Type': 'Sports', 'Car Class': 'A',
		Country: 'Japan', Collection: '', 'Add-Ons': ''
	}];

	it('keeps PR stunt name and type compatible and handles empty stunt data', () => {
		const options = deriveOptions(cars, [], [
			{ Name: 'Canyon Jump', Type: 'Danger Sign' },
			{ Name: 'Coastal Speed Trap', Type: 'Speed Trap' }
		], [], {});

		expect(options.pr_stunt_name).toEqual([
			{ value: 'Canyon Jump', details: 'Danger Sign' },
			{ value: 'Coastal Speed Trap', details: 'Speed Trap' }
		]);
		expect(options.pr_stunt_type).toEqual([{ value: 'Danger Sign' }, { value: 'Speed Trap' }]);

		const empty = deriveOptions(cars, [], [], [], {});
		expect(empty.pr_stunt_name).toEqual([]);
		expect(empty.pr_stunt_type).toEqual([]);
	});

	it('keeps Horizon Special stable values available for rolls and corrects display spelling only', () => {
		const stableValue = 'Reasonably Prices Cars';
		const options = deriveOptions(
			cars,
			[], [], [], { horizon_special: [stableValue] }
		);

		expect(options.horizon_special).toEqual([{ value: stableValue }]);
		expect(translateDataValue('horizon_special', options.horizon_special[0].value, 'en'))
			.toBe('Reasonably Priced Cars');
		expect(options.horizon_special[0].value).toBe(stableValue);
	});
});
