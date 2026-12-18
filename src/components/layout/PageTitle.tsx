/** Sets the document title. React 19 hoists <title> into <head>. */
export function PageTitle({ title }: { title?: string }) {
  return <title>{title ? `${title} · MechLab` : 'MechLab: Explore. Calculate. Engineer.'}</title>;
}
