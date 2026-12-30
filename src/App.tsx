/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy } from 'react';
import { ContactMailModal } from './components/ContactMailModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { PortfolioProvider, usePortfolio } from './context/PortfolioContext';
import { HomePage } from './pages/HomePage';

const AdminPage = lazy(() => import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })));
const BlogPage = lazy(() => import('./pages/BlogPage').then((m) => ({ default: m.BlogPage })));
const BlogPostPage = lazy(() => import('./pages/BlogPostPage').then((m) => ({ default: m.BlogPostPage })));
const ContactPage = lazy(() => import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })));
const GalleryPage = lazy(() => import('./pages/GalleryPage').then((m) => ({ default: m.GalleryPage })));
const NetworkingLabsPage = lazy(() =>
  import('./pages/NetworkingLabsPage').then((m) => ({ default: m.NetworkingLabsPage }))
);
const ProjectDetailPage = lazy(() =>
  import('./pages/ProjectDetailPage').then((m) => ({ default: m.ProjectDetailPage }))
);
const ProjectsPage = lazy(() => import('./pages/ProjectsPage').then((m) => ({ default: m.ProjectsPage })));
const ResumePage = lazy(() => import('./pages/ResumePage').then((m) => ({ default: m.ResumePage })));

function RouteFallback() {
  return (
    <div className="flex-1 flex items-center justify-center py-24 text-sm text-[#6B5E53] dark:text-slate-400">
      Loading...
    </div>
  );
}

function AppRouter() {
  const { currentPath, contactMailModalOpen, closeContactMailModal } = usePortfolio();
  const path = currentPath.replace(/\/+$/, '') || '/';

  let page: React.ReactNode;
  if (path === '/') {
    page = <HomePage />;
  } else if (path === '/projects') {
    page = <ProjectsPage />;
  } else if (path.startsWith('/projects/')) {
    page = <ProjectDetailPage slug={path.slice('/projects/'.length)} />;
  } else if (path === '/blog') {
    page = <BlogPage />;
  } else if (path.startsWith('/blog/')) {
    page = <BlogPostPage slug={path.slice('/blog/'.length)} />;
  } else if (path === '/labs') {
    page = <NetworkingLabsPage />;
  } else if (path === '/gallery') {
    page = <GalleryPage />;
  } else if (path === '/resume') {
    page = <ResumePage />;
  } else if (path === '/contact') {
    page = <ContactPage />;
  } else if (path === '/admin') {
    page = <AdminPage />;
  } else {
    page = <HomePage />;
  }

  const isAdminRoute = path === '/admin';

  return (
    <div
      className={
        isAdminRoute
          ? 'min-h-screen md:h-screen md:overflow-hidden flex flex-col bg-slate-100 text-slate-900 dark:bg-[#070B14] dark:text-slate-100'
          : 'min-h-screen flex flex-col bg-[#FAF7F2] text-[#131A24] dark:bg-[#0B1120] dark:text-slate-100'
      }
    >
      <Header />
      <div className={isAdminRoute ? 'flex-1 min-h-0 flex flex-col' : 'flex-1'}>
        <Suspense fallback={<RouteFallback />}>{page}</Suspense>
      </div>
      {!isAdminRoute && <Footer />}
      <ContactMailModal open={contactMailModalOpen} onClose={closeContactMailModal} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <PortfolioProvider>
        <AppRouter />
      </PortfolioProvider>
    </ErrorBoundary>
  );
}
