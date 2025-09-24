import { generateUniqueId } from '../src/common/utils/id-generator.util';

describe('ID Generator Utility', () => {
  it('should generate a number', () => {
    const id = generateUniqueId();

    expect(typeof id).toBe('number');
  });

  it('should generate positive numbers', () => {
    const id = generateUniqueId();

    expect(id).toBeGreaterThan(0);
  });

  it('should generate different IDs on consecutive calls', () => {
    const id1 = generateUniqueId();
    const id2 = generateUniqueId();

    expect(id1).not.toBe(id2);
  });

  it('should generate IDs based on timestamp', () => {
    const before = Date.now();
    const id = generateUniqueId();
    const after = Date.now();

    expect(id).toBeGreaterThanOrEqual(before);
    expect(id).toBeLessThanOrEqual(after + 1000); // Allow some margin for random component
  });

  it('should generate multiple unique IDs', () => {
    const ids = Array.from({ length: 10 }, () => generateUniqueId());
    const uniqueIds = new Set(ids);

    expect(uniqueIds.size).toBe(10);
  });

  it('should generate IDs with reasonable length', () => {
    const id = generateUniqueId();
    const idString = id.toString();

    // Should be at least 10 digits (timestamp length)
    expect(idString.length).toBeGreaterThanOrEqual(10);
  });
});


