import { Metadata } from 'next';
import EnterpriseClient from './EnterpriseClient';

export const metadata: Metadata = {
  title: 'Favora.pics Enterprise | White-label Studio',
};

export default function EnterprisePage() {
  return <EnterpriseClient />;
}
