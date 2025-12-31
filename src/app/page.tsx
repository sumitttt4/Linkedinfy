"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { toast } from "sonner";
import {
  Sparkles,
  Send,
  Linkedin,
  Loader2,
  Copy,
  Check,
  History,
  X,
  Trash2,
  Globe,
  RefreshCw,
  Zap,
} from "lucide-react";

interface SavedPost {
  id: string;
  original: string;
  transformed: string;
  createdAt: string;
  posted: boolean;
}

export default function Home() {
  const [rawThought, setRawThought] = useState("");
  const [transformedPost, setTransformedPost] = useState("");
  const [isTransforming, setIsTransforming] = useState(false);
  const [isPosting, setIsPosting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [savedPosts, setSavedPosts] = useState<SavedPost[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem("linkedinfy-posts");
    if (saved) {
      setSavedPosts(JSON.parse(saved));
    }
  }, []);

  const savePost = (original: string, transformed: string, posted: boolean) => {
    const newPost: SavedPost = {
      id: Date.now().toString(),
      original,
      transformed,
      createdAt: new Date().toISOString(),
      posted,
    };
    const updated = [newPost, ...savedPosts];
    setSavedPosts(updated);
    localStorage.setItem("linkedinfy-posts", JSON.stringify(updated));
  };

  const deletePost = (id: string) => {
    const updated = savedPosts.filter((p) => p.id !== id);
    setSavedPosts(updated);
    localStorage.setItem("linkedinfy-posts", JSON.stringify(updated));
    toast.success("Draft deleted");
  };

  const handleTransform = async () => {
    if (!rawThought.trim()) return;

    setIsTransforming(true);

    try {
      const response = await fetch("/api/transform", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ thought: rawThought }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to transform");
      }

      const data = await response.json();
      setTransformedPost(data.post);
      toast.success("Post generated successfully");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to generate post");
    } finally {
      setIsTransforming(false);
    }
  };

  const handlePost = async () => {
    if (!transformedPost.trim()) return;

    setIsPosting(true);

    try {
      const response = await fetch("/api/post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: transformedPost }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to post");
      }

      savePost(rawThought, transformedPost, true);
      setRawThought("");
      setTransformedPost("");
      toast.success("Posted to LinkedIn successfully!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to post to LinkedIn");
    } finally {
      setIsPosting(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(transformedPost);
      setCopied(true);
      toast.success("Copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const handleSaveDraft = () => {
    if (!transformedPost.trim()) return;
    savePost(rawThought, transformedPost, false);
    toast.success("Draft saved");
  };

  return (
    <main className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b bg-white/80 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0A66C2]">
              <Linkedin className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight">Linkedinfy</h1>
              <p className="text-xs text-muted-foreground">AI Ghostwriter</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowHistory(!showHistory)}
            >
              <History className="mr-2 h-4 w-4" />
              History
              {mounted && savedPosts.length > 0 && (
                <Badge variant="secondary" className="ml-2">
                  {savedPosts.length}
                </Badge>
              )}
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Input Section */}
          <Card className="border-2 shadow-sm">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
                  <Zap className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-lg">Brain Dump</CardTitle>
                  <CardDescription>Your raw, unfiltered thought</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                value={rawThought}
                onChange={(e) => setRawThought(e.target.value)}
                placeholder="Type your raw thought here...

Example: meetings without agenda are a waste of everyone's time"
                className="min-h-[200px] resize-none text-base"
              />
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  {rawThought.length} characters
                </span>
                <Button
                  onClick={handleTransform}
                  disabled={!rawThought.trim() || isTransforming}
                >
                  {isTransforming ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 h-4 w-4" />
                      Generate Post
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Preview Section */}
          <Card className="border-2 shadow-sm">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0A66C2]/10">
                    <Linkedin className="h-4 w-4 text-[#0A66C2]" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">LinkedIn Preview</CardTitle>
                    <CardDescription>Edit and post with one click</CardDescription>
                  </div>
                </div>
                {transformedPost && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleTransform}
                    disabled={isTransforming}
                  >
                    <RefreshCw className={`h-4 w-4 ${isTransforming ? 'animate-spin' : ''}`} />
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* LinkedIn Post Preview */}
              <div className="rounded-lg border bg-white p-4">
                <div className="mb-3 flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="bg-gradient-to-br from-slate-100 to-slate-200 text-sm font-medium text-slate-600">
                      SS
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="text-sm font-semibold">Sumit Sharma</p>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <span>Just now</span>
                      <span>·</span>
                      <Globe className="h-3 w-3" />
                    </div>
                  </div>
                </div>
                <Textarea
                  value={transformedPost}
                  onChange={(e) => setTransformedPost(e.target.value)}
                  placeholder="Your AI-generated post will appear here..."
                  className="min-h-[140px] resize-none border-0 bg-transparent p-0 text-sm focus-visible:ring-0"
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between gap-2">
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleCopy}
                    disabled={!transformedPost.trim()}
                  >
                    {copied ? (
                      <Check className="mr-2 h-4 w-4 text-green-600" />
                    ) : (
                      <Copy className="mr-2 h-4 w-4" />
                    )}
                    {copied ? "Copied" : "Copy"}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleSaveDraft}
                    disabled={!transformedPost.trim()}
                  >
                    Save Draft
                  </Button>
                </div>
                <Button
                  onClick={handlePost}
                  disabled={!transformedPost.trim() || isPosting}
                  className="bg-[#0A66C2] hover:bg-[#004182]"
                >
                  {isPosting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Posting...
                    </>
                  ) : (
                    <>
                      <Send className="mr-2 h-4 w-4" />
                      Post to LinkedIn
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* How it Works */}
        <div className="mt-12">
          <Card className="border bg-white/50">
            <CardContent className="py-6">
              <div className="flex flex-col items-center justify-center gap-8 sm:flex-row">
                <div className="flex items-center gap-3 text-center sm:text-left">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                    1
                  </div>
                  <span className="text-sm font-medium">Write your raw thought</span>
                </div>
                <Separator className="hidden h-px w-12 sm:block" orientation="horizontal" />
                <div className="flex items-center gap-3 text-center sm:text-left">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                    2
                  </div>
                  <span className="text-sm font-medium">Click Generate Post</span>
                </div>
                <Separator className="hidden h-px w-12 sm:block" orientation="horizontal" />
                <div className="flex items-center gap-3 text-center sm:text-left">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                    3
                  </div>
                  <span className="text-sm font-medium">Post to LinkedIn</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* History Sidebar */}
      {showHistory && (
        <div className="fixed inset-0 z-50 bg-black/50" onClick={() => setShowHistory(false)}>
          <div
            className="absolute right-0 top-0 h-full w-full max-w-md overflow-y-auto border-l bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 flex items-center justify-between border-b bg-white px-6 py-4">
              <h2 className="text-lg font-semibold">Post History</h2>
              <Button variant="ghost" size="icon" onClick={() => setShowHistory(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="space-y-4 p-6">
              {savedPosts.length === 0 ? (
                <div className="py-12 text-center">
                  <History className="mx-auto mb-3 h-12 w-12 text-muted-foreground/30" />
                  <p className="font-medium text-muted-foreground">No posts yet</p>
                  <p className="text-sm text-muted-foreground/70">
                    Start drafting to see your history
                  </p>
                </div>
              ) : (
                savedPosts.map((post) => (
                  <Card key={post.id} className="border">
                    <CardContent className="p-4">
                      <div className="mb-3 flex items-start justify-between gap-2">
                        <span className="text-xs text-muted-foreground">
                          {new Date(post.createdAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                        <div className="flex items-center gap-2">
                          {post.posted && (
                            <Badge variant="secondary" className="text-xs">
                              <Check className="mr-1 h-3 w-3" />
                              Posted
                            </Badge>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => deletePost(post.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" />
                          </Button>
                        </div>
                      </div>
                      <p className="line-clamp-4 whitespace-pre-wrap text-sm text-foreground/80">
                        {post.transformed}
                      </p>
                      <Separator className="my-3" />
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full"
                        onClick={() => {
                          setRawThought(post.original);
                          setTransformedPost(post.transformed);
                          setShowHistory(false);
                        }}
                      >
                        Load this draft
                      </Button>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
