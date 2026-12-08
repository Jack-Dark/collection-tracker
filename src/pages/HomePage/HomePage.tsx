import type { ReactNode } from 'react';

import BentoIcon from '@mui/icons-material/Bento';
import DevicesIcon from '@mui/icons-material/Devices';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import FormatListBulletedAddIcon from '@mui/icons-material/FormatListBulletedAdd';
import InsightsIcon from '@mui/icons-material/Insights';
import SecurityIcon from '@mui/icons-material/Security';
import { twJoin } from 'tailwind-merge';

import { PageWrapper } from '#/components/PageWrapper';

// TODO - REQUIRED FEATURE: FILL OUT HOMEPAGE
export const HomePage = () => {
  return (
    <PageWrapper>
      <div className="h-full content-start grid overflow-y-auto justify-center">
        <div className="h-full max-w-400 grid gap-20 justify-center">
          <h2 className="text-center">[HERO GRAPHIC HERE]</h2>

          <div className="grid gap-4">
            <div
              className={twJoin(
                'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4',
              )}
            >
              <HomepageGridItem
                description="Catalog items across any category"
                icon={<BentoIcon fontSize="inherit" />}
                title="Organize Your Collections"
              />
              <HomepageGridItem
                description="Add custom fields and share them across
              any of your collections"
                icon={<FormatListBulletedAddIcon fontSize="inherit" />}
                title="Track Key Details"
              />
              <HomepageGridItem
                description="Available and editable on any device"
                icon={<DevicesIcon fontSize="inherit" />}
                title="Access Anywhere"
              />
              <HomepageGridItem
                description="See how your collections break down in charts and graphs"
                icon={<InsightsIcon fontSize="inherit" />}
                title="View Statistics"
              />
              <HomepageGridItem
                description={
                  <>
                    We will <em>never</em> track you or sell your information
                  </>
                }
                icon={<SecurityIcon fontSize="inherit" />}
                title="Privacy First"
              />
              <HomepageGridItem
                description="Export your information and delete your account anytime, hassle free"
                icon={<FileDownloadIcon fontSize="inherit" />}
                title="Full Control of Your Data"
              />
            </div>
          </div>

          <div className="grid gap-4">
            <h2>Why it's important to track your collections</h2>
            <p>
              The absolute biggest reason is for those worst case scenarios
              where some (or all) of your collection is lost. We've all seen too
              many examples of folks that spent years building up their
              collection just to suffer a house fire or a break in and suddenly
              everything is gone. If you don't have a complete and comprehensive
              accounting of your collections, you're only going to get a
              fraction of what you're owed by insurance.
            </p>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};

type HomepageGridItemPropsDef = {
  description: ReactNode;
  icon: ReactNode;
  title: string;
};

const HomepageGridItem = (props: HomepageGridItemPropsDef) => {
  const { description, icon, title } = props;

  return (
    <div className="h-full p-10 grid gap-5 content-start justify-center border border-theme-divider-2 rounded-2xl bg-theme-surface-2">
      <div className="flex items-center justify-center">
        <div className="p-4 rounded-full bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-white flex items-center justify-center text-3xl">
          {icon}
        </div>
      </div>

      <div className="grid gap-2">
        <h2 className="text-center">{title}</h2>
        <p className="text-center text-theme-t2">{description}</p>
      </div>
    </div>
  );
};
