import { useEffect, useRef } from 'react';
import { Stack } from '../screens/Stack';
import { Workflow } from '../screens/Workflow';

export default function ReferencePage({
  route,
}: {
  route: 'workflow' | 'stack';
}) {
  const content = useRef<HTMLDivElement>(null);

  useEffect(() => {
    content.current
      ?.querySelector<HTMLHeadingElement>('h1')
      ?.focus({ preventScroll: true });
  }, []);

  return (
    <div ref={content}>{route === 'workflow' ? <Workflow /> : <Stack />}</div>
  );
}
