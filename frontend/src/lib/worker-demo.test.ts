import { describe, expect, it } from 'vitest';
import { updateDemoFollowUpStatus, validateMotherRegistration, type DemoMother } from './worker-demo';

const validRegistration = {
  name: 'Sample Mother',
  age: 28,
  language: 'kn' as const,
  deliveryDate: '2026-01-15',
};

describe('worker demo workflows', () => {
  it('validates required mother registration details and age bounds', () => {
    expect(validateMotherRegistration(validRegistration)).toEqual([]);
    expect(validateMotherRegistration({ ...validRegistration, name: ' ', age: 9 })).toHaveLength(2);
    expect(validateMotherRegistration({ ...validRegistration, deliveryDate: 'not-a-date' })).toContain('Choose a valid delivery date.');
    expect(validateMotherRegistration({ ...validRegistration, deliveryDate: '2026-02-31' })).toContain('Choose a valid delivery date.');
    expect(validateMotherRegistration({ ...validRegistration, deliveryDate: '2099-01-01' })).toContain('Delivery date cannot be in the future.');
  });

  it('marks a follow-up complete and clears completion time when reopened', () => {
    const mothers: DemoMother[] = [{
      id: 'mother-1',
      name: 'Sample Mother',
      age: 28,
      language: 'kn',
      deliveryDate: '2026-01-15',
      registeredAt: '2026-01-16T00:00:00.000Z',
      followUps: [{ id: 'follow-up-1', dueDate: '2026-01-20', note: 'Demo note', status: 'pending' }],
    }];
    const completed = updateDemoFollowUpStatus(mothers, 'mother-1', 'follow-up-1', 'completed', '2026-01-20T10:00:00.000Z');
    expect(completed[0].followUps[0]).toMatchObject({ status: 'completed', completedAt: '2026-01-20T10:00:00.000Z' });
    const reopened = updateDemoFollowUpStatus(completed, 'mother-1', 'follow-up-1', 'pending');
    expect(reopened[0].followUps[0]).toEqual({ id: 'follow-up-1', dueDate: '2026-01-20', note: 'Demo note', status: 'pending' });
  });
});
