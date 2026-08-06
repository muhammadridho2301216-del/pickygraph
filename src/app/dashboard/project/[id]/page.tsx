import ProjectDetailClient from './ProjectDetailClient';

export default async function ProjectDetailPage({ params }: { params: { id: string } }) {
  const { id } = await Promise.resolve(params);
  return <ProjectDetailClient id={id} />;
}
