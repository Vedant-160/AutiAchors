import React, { useState, useEffect } from 'react';
import { auth, db } from '../firebase';
import { collection, query, orderBy, getDocs, addDoc, limit, where } from 'firebase/firestore';
import { CommunityPost } from '../types';
import { MessageSquare, Heart, Share2, Plus, Loader2, Search, Filter, User } from 'lucide-react';
import { format } from 'date-fns';
import ReactMarkdown from 'react-markdown';

export const CommunityHub: React.FC = () => {
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [loading, setLoading] = useState(false);
  const [showAddPost, setShowAddPost] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [type, setType] = useState<'blog' | 'forum'>('forum');
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState<'all' | 'blog' | 'forum'>('all');

  useEffect(() => {
    const fetchPosts = async () => {
      setLoading(true);
      let q = query(collection(db, 'communityPosts'), orderBy('createdAt', 'desc'), limit(20));
      if (filter !== 'all') {
        q = query(collection(db, 'communityPosts'), where('type', '==', filter), orderBy('createdAt', 'desc'), limit(20));
      }
      const querySnapshot = await getDocs(q);
      const postsData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as CommunityPost));
      setPosts(postsData);
      setLoading(false);
    };
    fetchPosts();
  }, [filter]);

  const handleAddPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;
    setSaving(true);

    const newPost: CommunityPost = {
      authorId: auth.currentUser.uid,
      authorName: auth.currentUser.displayName || 'Anonymous',
      title,
      content,
      type,
      createdAt: new Date().toISOString(),
      likes: 0
    };

    try {
      const docRef = await addDoc(collection(db, 'communityPosts'), newPost);
      setPosts([{ ...newPost, id: docRef.id }, ...posts]);
      setTitle('');
      setContent('');
      setShowAddPost(false);
    } catch (err) {
      console.error('Error saving post:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
          <div>
            <h1 className="text-4xl font-bold text-slate-900 mb-2">Community Hub</h1>
            <p className="text-slate-500">Connect, share, and learn from experts and families.</p>
          </div>

          <button
            onClick={() => setShowAddPost(true)}
            className="px-6 py-3 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 flex items-center gap-2"
          >
            <Plus size={20} /> Create Post
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Filters */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
              <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                <Filter size={18} className="text-indigo-600" /> Filters
              </h3>
              <div className="space-y-2">
                {['all', 'blog', 'forum'].map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f as any)}
                    className={`w-full text-left px-4 py-2.5 rounded-xl font-bold text-sm capitalize transition-all ${
                      filter === f
                        ? 'bg-indigo-50 text-indigo-600'
                        : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                    }`}
                  >
                    {f} Posts
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-indigo-600 p-6 rounded-3xl shadow-xl shadow-indigo-100 text-white">
              <h3 className="text-lg font-bold mb-4">Expert Advice</h3>
              <p className="text-indigo-100 text-sm leading-relaxed mb-6">
                Get insights from leading developmental specialists and therapists.
              </p>
              <button className="w-full py-2.5 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl transition-all text-sm border border-white/20">
                Browse Articles
              </button>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3 space-y-8">
            {showAddPost && (
              <div className="bg-white p-8 rounded-3xl shadow-xl border border-indigo-100 animate-in fade-in slide-in-from-top-4 duration-300">
                <h3 className="text-xl font-bold text-slate-900 mb-6">Create New Post</h3>
                <form onSubmit={handleAddPost} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                      placeholder="Post Title"
                    />
                    <select
                      value={type}
                      onChange={(e) => setType(e.target.value as any)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-slate-600"
                    >
                      <option value="forum">Forum Discussion</option>
                      <option value="blog">Blog Post</option>
                    </select>
                  </div>
                  <textarea
                    required
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none min-h-[150px]"
                    placeholder="Share your story or ask a question... (Markdown supported)"
                  />
                  <div className="flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setShowAddPost(false)}
                      className="px-6 py-3 bg-white text-slate-500 font-bold rounded-xl border border-slate-200 hover:bg-slate-50 transition-all"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="px-8 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-all disabled:opacity-70 flex items-center gap-2"
                    >
                      {saving ? <Loader2 className="animate-spin" size={20} /> : 'Publish Post'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {loading ? (
              <div className="flex justify-center py-20">
                <Loader2 className="animate-spin text-indigo-600" size={48} />
              </div>
            ) : (
              <div className="space-y-6">
                {posts.length > 0 ? (
                  posts.map((post) => (
                    <div key={post.id} className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-all group">
                      <div className="flex justify-between items-start mb-6">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
                            <User size={24} />
                          </div>
                          <div>
                            <h4 className="font-bold text-slate-900">{post.authorName}</h4>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                              {format(new Date(post.createdAt), 'MMM dd, yyyy')} • {post.type}
                            </p>
                          </div>
                        </div>
                        <span className={`px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-widest ${
                          post.type === 'blog' ? 'bg-emerald-50 text-emerald-600' : 'bg-indigo-50 text-indigo-600'
                        }`}>
                          {post.type}
                        </span>
                      </div>

                      <h3 className="text-2xl font-bold text-slate-900 mb-4 group-hover:text-indigo-600 transition-colors">
                        {post.title}
                      </h3>

                      <div className="prose prose-slate max-w-none text-slate-600 leading-relaxed mb-8 line-clamp-3">
                        <ReactMarkdown>{post.content}</ReactMarkdown>
                      </div>

                      <div className="flex items-center gap-6 pt-6 border-t border-slate-50">
                        <button className="flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-rose-500 transition-colors">
                          <Heart size={18} /> {post.likes} Likes
                        </button>
                        <button className="flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-indigo-600 transition-colors">
                          <MessageSquare size={18} /> 12 Comments
                        </button>
                        <button className="flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-emerald-600 transition-colors ml-auto">
                          <Share2 size={18} /> Share
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="bg-white p-20 rounded-3xl text-center border border-slate-100">
                    <p className="text-slate-400 text-lg">No posts found in this category.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
