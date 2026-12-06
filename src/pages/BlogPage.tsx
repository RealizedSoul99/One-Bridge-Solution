import React, { useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { BlogArticle, BlogCategory } from '@/src/types/domain';

interface BlogPageProps {
  blogs: BlogArticle[];
  onNavigate: (path: string) => void;
}

const CATEGORIES: Array<'All' | BlogCategory> = [
  'All',
  'Corporate Strategy',
  'Brand & Digital',
  'Corporate Events',
  'Supply Chain',
  'Workforce & HR',
];

export const BlogPage: React.FC<BlogPageProps> = ({ blogs, onNavigate }) => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | BlogCategory>('All');
  const [activeArticle, setActiveArticle] = useState<BlogArticle | null>(null);

  const visibleBlogs =
    selectedCategory === 'All'
      ? blogs
      : blogs.filter((b) => b.category === selectedCategory);

  return (
    <div className="bg-[#F8FAFC] min-h-[75vh]">
      <section className="bg-[#081123] text-white py-16 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-medium text-[#E2BE5B] mb-2">
            Insights &amp; Perspectives
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight max-w-3xl text-balance mb-4">
            Corporate Strategy, Operations &amp; Brand Leadership in Pakistan
          </h1>
          <p className="text-slate-300 text-base max-w-2xl leading-relaxed">
            Practical playbooks and industry briefings from One Bridge Solution’s advisory and operations teams.
          </p>
        </div>
      </section>

      <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-2 p-1.5 bg-slate-200/70 rounded-xl mb-10">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#081123] text-white'
                  : 'text-slate-700 hover:bg-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {visibleBlogs.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-3">
            <p className="text-sm text-slate-600">No published articles in this category yet.</p>
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className="text-xs font-semibold text-[#081123] underline cursor-pointer"
            >
              View all articles
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleBlogs.map((article) => (
              <article
                key={article.id}
                className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-medium text-[#9A7414]">{article.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{article.publishedDate}</span>
                    <span aria-hidden="true">·</span>
                    <span>{article.readTime}</span>
                  </div>
                  <h2 className="font-display text-lg font-semibold text-[#081123] leading-snug">
                    {article.title}
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">{article.excerpt}</p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs text-slate-500">{article.author}</span>
                  <button
                    type="button"
                    onClick={() => setActiveArticle(article)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#081123] hover:text-[#9A7414] cursor-pointer"
                  >
                    <span>Read Article</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {activeArticle && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#081123]/80 flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-8 border border-slate-200 shadow-2xl my-auto space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-medium text-[#9A7414]">{activeArticle.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeArticle.publishedDate}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeArticle.readTime}</span>
                </div>
                <h2 className="font-display text-2xl font-semibold text-[#081123]">
                  {activeArticle.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                aria-label="Close article"
                className="w-9 h-9 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-line max-h-[55vh] overflow-y-auto pr-1">
              {activeArticle.content}
            </div>

            <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-4">
              <span className="text-xs text-slate-500">By {activeArticle.author}</span>
              <button
                type="button"
                onClick={() => {
                  setActiveArticle(null);
                  onNavigate('/contact');
                }}
                className="px-4 py-2 bg-[#081123] text-white text-xs font-semibold rounded-lg hover:bg-[#132549] cursor-pointer"
              >
                Speak With Our Advisory Team
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
