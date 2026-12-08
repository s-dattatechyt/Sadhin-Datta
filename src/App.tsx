/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { PortfolioProvider, usePortfolio } from './context/PortfolioContext';
import { AdminPage } from './pages/AdminPage';
import { BlogPage } from './pages/BlogPage';
import { BlogPostPage } from './pages/BlogPostPage';
import { ContactPage } from './pages/ContactPage';
import { GalleryPage } from './pages/GalleryPage';
import { HomePage } from './pages/HomePage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { ResumePage } from './pages/ResumePage';

function AppRouter() {
  const { currentPath } = usePortfolio();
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
      <div className={isAdminRoute ? 'flex-1 min-h-0 flex flex-col' : 'flex-1'}>{page}</div>
      {!isAdminRoute && <Footer />}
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
