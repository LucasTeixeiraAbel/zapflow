export * from './phone';
export * from './contact';

export interface Tenant {
  id: string;
  name: string;
  createdAt: Date;
}

export interface User {
  id: string;
  email: string;
  tenantId: string;
  name: string;
}

export interface Contact {
  id: string;
  tenantId: string;
  name: string;
  phone: string;
  tags: string[];
  consentStatus: 'OPT_IN' | 'OPT_OUT' | 'PENDING';
}

export interface Campaign {
  id: string;
  tenantId: string;
  name: string;
  status: 'DRAFT' | 'SCHEDULED' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  createdAt: Date;
}
