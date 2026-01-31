import { PenaltyLedgerEntry } from '../store/store';

export type GardenStatus = 'healthy' | 'withered' | 'dormant';

export const calculateHabitStatus = (
    covenantId: number,
    penalties: PenaltyLedgerEntry[]
): GardenStatus => {
    // If there are unpaid penalties for this covenant, it is withered
    const hasUnpaidPenalties = penalties.some(
        p => p.covenant_id === covenantId && !p.is_paid
    );

    if (hasUnpaidPenalties) {
        return 'withered';
    }

    // If no penalties, it is healthy (or dormant if inactive, but we assume active for now)
    return 'healthy';
};
