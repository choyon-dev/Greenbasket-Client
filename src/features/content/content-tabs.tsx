import { TabLinks } from '@/components/tab-links';

export function ContentTabs() {
  return (
    <TabLinks
      label="Content"
      links={[
        { to: '/admin/content', text: 'Home page' },
        { to: '/admin/content/pages', text: 'Pages' },
        { to: '/admin/content/posts', text: 'Blog' },
      ]}
    />
  );
}
