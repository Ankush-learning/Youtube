import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, UploadCloud, Film, ImagePlus, Sparkles, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CATEGORIES } from '../data/categories';
import { createThumbnailDataUri } from '../utils/artwork';
import { api } from '../api/client';

const DEMO_VIDEO_URL =
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4';

const THUMB_PRESETS = [
  { id: 'code', label: 'Dev Blue', from: '#0b1120', to: '#1e3a8a', accent: '#38bdf8', motif: 'code' },
  { id: 'ai', label: 'AI Violet', from: '#1e1b4b', to: '#4c1d95', accent: '#c084fc', motif: 'ai' },
  { id: 'cinema', label: 'Crimson', from: '#18181b', to: '#7f1d1d', accent: '#f87171', motif: 'cinema' },
  { id: 'gaming', label: 'Emerald', from: '#022c22', to: '#065f46', accent: '#34d399', motif: 'gaming' },
  { id: 'travel', label: 'Teal', from: '#042f2e', to: '#155e75', accent: '#2dd4bf', motif: 'travel' },
];

export default function UploadModal() {
  const navigate = useNavigate();
  const { uploadModalOpen, setUploadModalOpen, uploadVideo } = useApp();

  const fileInputRef = useRef(null);
  const thumbInputRef = useRef(null);

  const [step, setStep] = useState('select'); // 'select' | 'details'
  const [videoUrl, setVideoUrl] = useState(DEMO_VIDEO_URL);
  const [videoFileName, setVideoFileName] = useState('');
  const [duration, setDuration] = useState(185);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Programming');
  const [tagsInput, setTagsInput] = useState('tutorial, react, coding');
  const [presetId, setPresetId] = useState('code');
  const [customThumb, setCustomThumb] = useState('');
  const [dragging, setDragging] = useState(false);

  if (!uploadModalOpen) return null;

  const activePreset = THUMB_PRESETS.find((p) => p.id === presetId) || THUMB_PRESETS[0];
  const generatedThumbnail =
    customThumb ||
    createThumbnailDataUri({
      kicker: category.toUpperCase(),
      headline: title.trim() || 'My New Video',
      subline: 'Uploaded via YouTube Studio',
      from: activePreset.from,
      to: activePreset.to,
      accent: activePreset.accent,
      motif: activePreset.motif,
      badge: 'NEW',
    });

  const resetAndClose = () => {
    setStep('select');
    setTitle('');
    setDescription('');
    setCustomThumb('');
    setVideoFileName('');
    setUploadModalOpen(false);
  };

  const handleVideoFile = async (file) => {
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    setVideoUrl(objectUrl);
    setVideoFileName(file.name);
    setTitle(file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '));

    const tempVideo = document.createElement('video');
    tempVideo.preload = 'metadata';
    tempVideo.onloadedmetadata = () => {
      if (Number.isFinite(tempVideo.duration) && tempVideo.duration > 0) {
        setDuration(Math.round(tempVideo.duration));
      }
    };
    tempVideo.src = objectUrl;
    setStep('details');

    // Persist file to Express /uploads if backend is running
    try {
      const uploaded = await api.uploadFile(file);
      if (uploaded?.url) setVideoUrl(uploaded.url);
    } catch {
      // Keep local object URL fallback
    }
  };

  const handleUseDemoClip = () => {
    setVideoUrl(DEMO_VIDEO_URL);
    setVideoFileName('demo-hd-clip.mp4');
    setTitle('My Awesome Project Demo — Built With React & Tailwind');
    setDescription(
      'Walkthrough of my latest web application built with modern React, custom HTML5 video controls, and responsive design.'
    );
    setDuration(195);
    setStep('details');
  };

  const handleThumbUpload = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setCustomThumb(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handlePublish = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    const created = uploadVideo({
      title: title.trim(),
      description: description.trim() || 'Uploaded via YouTube Creator Studio.',
      category,
      duration,
      videoUrl,
      thumbnail: generatedThumbnail,
      tags: tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    });
    resetAndClose();
    navigate(`/watch/${created.id}`);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={resetAndClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl bg-[var(--yt-menu-bg)] border border-[var(--yt-border)] shadow-2xl overflow-hidden animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[var(--yt-border)] flex items-center justify-between shrink-0">
          <h2 className="text-lg font-semibold">
            {step === 'select' ? 'Upload videos' : 'Video details'}
          </h2>
          <button
            type="button"
            onClick={resetAndClose}
            className="p-1.5 rounded-full hover:bg-[var(--yt-surface)] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1">
          {step === 'select' ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                handleVideoFile(e.dataTransfer.files?.[0]);
              }}
              className={`py-14 px-6 rounded-2xl border-2 border-dashed transition-colors flex flex-col items-center text-center ${
                dragging
                  ? 'border-blue-500 bg-blue-500/10'
                  : 'border-[var(--yt-border)] bg-[var(--yt-bg)]/50'
              }`}
            >
              <div className="w-24 h-24 rounded-full bg-[var(--yt-surface)] flex items-center justify-center mb-5">
                <UploadCloud className="w-11 h-11 text-[var(--yt-text-secondary)]" />
              </div>
              <p className="font-medium text-base mb-1">Drag and drop video files to upload</p>
              <p className="text-xs text-[var(--yt-text-secondary)] mb-6">
                Supports MP4 / WebM preview locally in your browser, or try an instant HD demo clip.
              </p>

              <input
                ref={fileInputRef}
                type="file"
                accept="video/*"
                className="hidden"
                onChange={(e) => handleVideoFile(e.target.files?.[0])}
              />

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-5 py-2.5 rounded-full bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium cursor-pointer"
                >
                  Select video file
                </button>
                <button
                  type="button"
                  onClick={handleUseDemoClip}
                  className="px-5 py-2.5 rounded-full bg-[var(--yt-surface)] hover:bg-[var(--yt-surface-hover)] text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-red-400" />
                  Use demo HD clip
                </button>
              </div>
            </div>
          ) : (
            <form id="upload-form" onSubmit={handlePublish} className="grid grid-cols-1 md:grid-cols-5 gap-6">
              {/* Left Form Fields */}
              <div className="md:col-span-3 space-y-4">
                <div>
                  <label className="text-xs font-medium text-[var(--yt-text-secondary)] block mb-1.5">
                    Title (required)
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Add a title that describes your video"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--yt-bg)] border border-[var(--yt-border)] text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-[var(--yt-text-secondary)] block mb-1.5">
                    Description
                  </label>
                  <textarea
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Tell viewers about your video"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--yt-bg)] border border-[var(--yt-border)] text-sm outline-none focus:border-blue-500 resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-[var(--yt-text-secondary)] block mb-1.5">
                      Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--yt-bg)] border border-[var(--yt-border)] text-sm outline-none"
                    >
                      {CATEGORIES.filter((c) => c !== 'All' && c !== 'Live').map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-[var(--yt-text-secondary)] block mb-1.5">
                      Tags (comma separated)
                    </label>
                    <input
                      type="text"
                      value={tagsInput}
                      onChange={(e) => setTagsInput(e.target.value)}
                      placeholder="react, webdev, demo"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--yt-bg)] border border-[var(--yt-border)] text-sm outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                {/* Thumbnail Picker */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-medium text-[var(--yt-text-secondary)]">
                      Thumbnail style
                    </label>
                    <button
                      type="button"
                      onClick={() => thumbInputRef.current?.click()}
                      className="text-xs text-blue-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <ImagePlus className="w-3.5 h-3.5" />
                      Upload custom image
                    </button>
                    <input
                      ref={thumbInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleThumbUpload(e.target.files?.[0])}
                    />
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {THUMB_PRESETS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setCustomThumb('');
                          setPresetId(p.id);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 border cursor-pointer ${
                          !customThumb && presetId === p.id
                            ? 'border-blue-500 bg-blue-500/15'
                            : 'border-[var(--yt-border)] bg-[var(--yt-surface)]'
                        }`}
                      >
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: p.accent }} />
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Live Preview */}
              <div className="md:col-span-2 space-y-3">
                <p className="text-xs font-medium text-[var(--yt-text-secondary)]">Live preview</p>
                <div className="rounded-xl overflow-hidden border border-[var(--yt-border)] bg-[var(--yt-bg)]">
                  <div className="aspect-video bg-black overflow-hidden">
                    <img
                      src={generatedThumbnail}
                      alt="Thumbnail preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-3 space-y-1.5">
                    <p className="text-xs text-[var(--yt-text-secondary)] flex items-center gap-1.5">
                      <Film className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{videoFileName || 'video.mp4'}</span>
                    </p>
                    <p className="text-sm font-semibold line-clamp-2">
                      {title.trim() || 'Untitled video'}
                    </p>
                    <p className="text-xs text-green-400 flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" /> Ready to publish in HD
                    </p>
                  </div>
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Footer */}
        {step === 'details' && (
          <div className="px-6 py-3.5 border-t border-[var(--yt-border)] flex items-center justify-between shrink-0">
            <button
              type="button"
              onClick={() => setStep('select')}
              className="px-4 py-2 rounded-full text-sm font-medium hover:bg-[var(--yt-surface)] cursor-pointer"
            >
              Back
            </button>
            <button
              type="submit"
              form="upload-form"
              disabled={!title.trim()}
              className="px-6 py-2 rounded-full bg-blue-500 hover:bg-blue-600 disabled:opacity-40 text-white text-sm font-semibold cursor-pointer"
            >
              Publish video
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
