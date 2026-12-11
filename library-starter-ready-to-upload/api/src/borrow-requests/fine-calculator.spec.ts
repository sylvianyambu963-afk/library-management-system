import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  it('returns 0 when returned on time', () => {
    expect(calculateFine('2026-05-10', '2026-05-10', 2)).toBe(0);
  });

  it('calculates fine when returned late', () => {
    expect(calculateFine('2026-05-10', '2026-05-13', 2)).toBe(6);
  });
});
