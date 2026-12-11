export function txState(tx: any): 'pending'|'finalized'|'failed';
export function releaseStatus(release: any): string;
export function gateSummary(policy: any, releases: any): {rows:any[];ready:number;required:number;cleared:boolean};
export const reasonText: Record<string,string>;
