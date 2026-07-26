import { MAX_TEMPERATURE_C, temperatureLabel } from '../../src/components/TemperatureGauge/TemperatureGauge';

describe('temperatureLabel', () => {
  test('is 0°C at the top of the page', () => {
    expect(temperatureLabel(0)).toBe('0°C');
  });

  test('reaches the sear temperature at the bottom of the page', () => {
    expect(temperatureLabel(1)).toBe(`${MAX_TEMPERATURE_C}°C`);
  });

  test('rounds intermediate progress to whole degrees', () => {
    expect(temperatureLabel(0.5)).toBe('115°C');
  });
});
