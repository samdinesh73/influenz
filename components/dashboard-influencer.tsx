"use client";

import * as React from "react";
import { useState, useMemo, useEffect } from "react";
import { Influencer, Campaign, ApplicationState, InvitationState, ChatMessage, WalletTransaction, RatingReview } from "@/lib/mockData";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  UserIcon, 
  SearchIcon, 
  MessageSquareIcon, 
  DatabaseIcon, 
  SendIcon, 
  MapPinIcon, 
  PaperclipIcon, 
  FileTextIcon, 
  CheckCircle2Icon,
  ShieldCheckIcon,
  TrendingUpIcon,
  EyeIcon,
  UploadIcon
} from "lucide-react";
import {
  InstagramIcon,
  YoutubeIcon,
  LinkedinIcon
} from "@/components/social-icons";

interface InfluencerProps {
  view: string;
  setView: (v: string) => void;
  campaigns: Campaign[];
  applications: ApplicationState[];
  setApplications: React.Dispatch<React.SetStateAction<ApplicationState[]>>;
  invitations: InvitationState[];
  setInvitations: React.Dispatch<React.SetStateAction<InvitationState[]>>;
  chats: ChatMessage[];
  setChats: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  payments: WalletTransaction[];
  setPayments: React.Dispatch<React.SetStateAction<WalletTransaction[]>>;
  initialCampId?: string;
  initialApplyId?: string;
}

export function DashboardInfluencer({
  view,
  setView,
  campaigns,
  applications,
  setApplications,
  invitations,
  setInvitations,
  chats,
  setChats,
  payments,
  setPayments,
  initialCampId,
  initialApplyId
}: InfluencerProps) {
  
  // Influencer profile settings (Simulated state)
  const [profileBio, setProfileBio] = useState("Software engineer & tech reviewer. Unboxing tomorrow's gadgets today.");
  const [postPrice, setPostPrice] = useState("10000");
  const [reelPrice, setReelPrice] = useState("18000");
  const [storyPrice, setStoryPrice] = useState("6000");
  
  // Active Pitch state
  const [proposalPitch, setProposalPitch] = useState("");
  const [selectedCampForPitch, setSelectedCampForPitch] = useState<Campaign | null>(null);

  // Selected Campaign Details Modal
  const [selectedCamp, setSelectedCamp] = useState<Campaign | null>(null);

  // Chat parameters
  const [activeChatBrand, setActiveChatBrand] = useState<string>("brand-1"); // FitFuel Nutrition by default
  const [messageText, setMessageText] = useState("");

  // Invoice uploader simulation
  const [invoiceFile, setInvoiceFile] = useState("");
  const [payoutBank, setPayoutBank] = useState("");

  // Handle URL deep links
  useEffect(() => {
    if (initialCampId) {
      const found = campaigns.find(c => c.id === initialCampId);
      if (found) setSelectedCamp(found);
    }
    if (initialApplyId) {
      const found = campaigns.find(c => c.id === initialApplyId);
      if (found) setSelectedCampForPitch(found);
    }
  }, [initialCampId, initialApplyId, campaigns]);

  // Submit application pitch
  const handleSubmitProposal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCampForPitch || !proposalPitch.trim()) return;

    const newApp: ApplicationState = {
      id: `app-${Date.now()}`,
      campaignId: selectedCampForPitch.id,
      influencerId: "inf-3", // Ananya Hegde's mock account
      status: "applied",
      proposal: proposalPitch,
      createdAt: new Date().toISOString()
    };

    setApplications(prev => [newApp, ...prev]);
    alert("Application submitted! Brand will review your proposal shortly.");
    
    setProposalPitch("");
    setSelectedCampForPitch(null);
    setView("applications");
  };

  // Accept direct invitation
  const handleAcceptInvite = (inviteId: string) => {
    setInvitations(prev => prev.map(inv => inv.id === inviteId ? { ...inv, status: "accepted" } : inv));
    alert("Invitation accepted! Brand partner has been notified.");
  };

  // Decline invitation
  const handleDeclineInvite = (inviteId: string) => {
    setInvitations(prev => prev.map(inv => inv.id === inviteId ? { ...inv, status: "rejected" } : inv));
    alert("Invitation declined.");
  };

  // Send message to brand
  const handleSendMessage = () => {
    if (!messageText.trim()) return;

    const newMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      senderId: "inf-3", // Ananya
      receiverId: activeChatBrand,
      message: messageText,
      isRead: false,
      createdAt: new Date().toISOString()
    };

    setChats(prev => [...prev, newMessage]);
    setMessageText("");
  };

  // Upload Invoice Simulation
  const handleUploadInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!invoiceFile || !payoutBank) return;
    alert("Invoice submitted! Admin will audit and release escrow payments shortly.");
    setInvoiceFile("");
    setPayoutBank("");
  };

  // Active Chats Selector
  const activeChatMessages = useMemo(() => {
    return chats.filter(
      c => (c.senderId === "inf-3" && c.receiverId === activeChatBrand) ||
           (c.senderId === activeChatBrand && c.receiverId === "inf-3")
    );
  }, [chats, activeChatBrand]);

  // Analytics counts
  const totalEarnings = payments.filter(p => p.influencerId === "inf-3" || p.influencerId === "inf-4").reduce((a, c) => a + c.amount, 0);
  const activeEscrows = payments.filter(p => (p.influencerId === "inf-3" || p.influencerId === "inf-4") && p.status === "escrowed").reduce((a, c) => a + c.amount, 0);

  return (
    <div className="flex-1 space-y-6 p-4 md:p-6 bg-zinc-50 dark:bg-zinc-950 font-sans">
      
      {/* 1. OVERVIEW VIEW */}
      {view === "overview" && (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">Ananya Hegde's Creator Portal</h2>
              <p className="text-xs text-zinc-500">Track reach analytics, pending invoice payments, and direct invites.</p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs px-3 py-1 bg-white border-zinc-200">
                Wallet Escrow: <strong className="ml-1 text-zinc-900">₹{activeEscrows.toLocaleString()}</strong>
              </Badge>
              <Button size="sm" className="bg-zinc-900 text-zinc-50 dark:bg-zinc-50 dark:text-zinc-900" onClick={() => setView("payments")}>
                Upload Invoice
              </Button>
            </div>
          </div>

          {/* Stats grid */}
          <div className="grid gap-4 md:grid-cols-3">
            <Card className="border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900 shadow-xs">
              <CardHeader className="pb-2">
                <CardDescription className="text-xs uppercase font-medium">Total Platform Earnings</CardDescription>
                <CardTitle className="text-2xl font-bold">₹{totalEarnings.toLocaleString()}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-[10px] text-zinc-400">Total payouts processed via escrow</p>
              </CardContent>
            </Card>

            <Card className="border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900 shadow-xs">
              <CardHeader className="pb-2">
                <CardDescription className="text-xs uppercase font-medium">Average Engagement</CardDescription>
                <CardTitle className="text-2xl font-bold">4.8%</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-[10px] text-zinc-400">Steady interaction rate index</p>
              </CardContent>
            </Card>

            <Card className="border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900 shadow-xs">
              <CardHeader className="pb-2">
                <CardDescription className="text-xs uppercase font-medium">Active Applications</CardDescription>
                <CardTitle className="text-2xl font-bold">
                  {applications.filter(a => a.status === "applied" || a.status === "shortlisted").length}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-[10px] text-zinc-400">Pitches currently reviewed by brands</p>
              </CardContent>
            </Card>
          </div>

          {/* Direct Invites & Open Briefs */}
          <div className="grid gap-6 md:grid-cols-2">
            
            {/* Direct Invites */}
            <Card className="border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
              <CardHeader>
                <CardTitle className="text-sm font-bold">Direct Collaboration Invites</CardTitle>
                <CardDescription>Review direct sponsorship contracts sent by brands.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {invitations.filter(i => i.status === "sent").length === 0 ? (
                  <p className="text-center py-6 text-xs text-zinc-400">No invitations awaiting review.</p>
                ) : (
                  invitations.filter(i => i.status === "sent").map(inv => {
                    const camp = campaigns.find(c => c.id === inv.campaignId);
                    if (!camp) return null;
                    return (
                      <div key={inv.id} className="p-3 border border-zinc-200 rounded-lg dark:border-zinc-800 bg-zinc-50/50 flex items-center justify-between text-xs gap-4">
                        <div>
                          <p className="font-bold text-zinc-900 dark:text-zinc-50">{camp.companyName}</p>
                          <p className="text-[10px] text-zinc-500">Campaign: {camp.title} • Budget: ₹{camp.budget.toLocaleString()}</p>
                        </div>
                        <div className="flex gap-2">
                          <Button size="xs" variant="outline" onClick={() => handleDeclineInvite(inv.id)}>Decline</Button>
                          <Button size="xs" className="bg-zinc-900 text-zinc-50" onClick={() => handleAcceptInvite(inv.id)}>Accept</Button>
                        </div>
                      </div>
                    );
                  })
                )}
              </CardContent>
            </Card>

            {/* Platform Analytics Card */}
            <Card className="border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900 text-xs">
              <CardHeader>
                <CardTitle className="text-sm font-bold">Geographic Reach Index</CardTitle>
                <CardDescription>Breakdown of followers location segments.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span>Karnataka (Bengaluru)</span>
                    <span className="font-bold">45%</span>
                  </div>
                  <div className="h-2 bg-zinc-100 dark:bg-zinc-850 rounded overflow-hidden">
                    <div className="h-full bg-zinc-900 dark:bg-zinc-100" style={{ width: "45%" }}></div>
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span>Maharashtra (Mumbai)</span>
                    <span className="font-bold">25%</span>
                  </div>
                  <div className="h-2 bg-zinc-100 dark:bg-zinc-850 rounded overflow-hidden">
                    <div className="h-full bg-zinc-900 dark:bg-zinc-100" style={{ width: "25%" }}></div>
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span>Tamil Nadu (Chennai)</span>
                    <span className="font-bold">20%</span>
                  </div>
                  <div className="h-2 bg-zinc-100 dark:bg-zinc-850 rounded overflow-hidden">
                    <div className="h-full bg-zinc-900 dark:bg-zinc-100" style={{ width: "20%" }}></div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}

      {/* 2. PROFILE & PORTFOLIO */}
      {view === "profile" && (
        <Card className="border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
          <CardHeader className="flex-row items-center gap-4 space-y-0 border-b pb-4 border-zinc-100 dark:border-zinc-800">
            <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200" className="size-16 rounded-full object-cover border" />
            <div>
              <div className="flex items-center gap-1">
                <CardTitle className="text-base font-bold">Ananya Hegde</CardTitle>
                <ShieldCheckIcon className="size-4 text-zinc-900 fill-zinc-900 text-white dark:text-zinc-50 dark:fill-zinc-900" />
              </div>
              <CardDescription>@tech_ananya • Gadget reviewer & code writer</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-6 pt-6 text-xs text-zinc-600 dark:text-zinc-400">
            <div className="space-y-2">
              <Label htmlFor="prof-bio">Bio intro</Label>
              <Input id="prof-bio" value={profileBio} onChange={e => setProfileBio(e.target.value)} />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-1">
                <Label>Post Quote (INR ₹)</Label>
                <Input value={postPrice} onChange={e => setPostPrice(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>Reel Quote (INR ₹)</Label>
                <Input value={reelPrice} onChange={e => setReelPrice(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>Story Quote (INR ₹)</Label>
                <Input value={storyPrice} onChange={e => setStoryPrice(e.target.value)} />
              </div>
            </div>

            <Separator />

            <div className="space-y-3">
              <h4 className="font-bold text-zinc-800 dark:text-zinc-200">Social Handles Linked</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 border rounded flex items-center gap-2 dark:border-zinc-800">
                  <InstagramIcon className="size-4 text-zinc-500" />
                  <div>
                    <p className="font-bold text-zinc-900 dark:text-zinc-100">Instagram</p>
                    <p className="text-[10px] text-zinc-400">@tech_ananya • 95K followers</p>
                  </div>
                </div>
                <div className="p-3 border rounded flex items-center gap-2 dark:border-zinc-800">
                  <YoutubeIcon className="size-4 text-zinc-500" />
                  <div>
                    <p className="font-bold text-zinc-900 dark:text-zinc-100">YouTube Channel</p>
                    <p className="text-[10px] text-zinc-400">Ananya Codes • 120K subscribers</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 3. EXPLORE CAMPAIGNS BRIEF VIEW */}
      {view === "search_campaigns" && (
        <div className="space-y-4 text-xs">
          <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-50">Marketplace Campaign Briefs</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {campaigns.map(camp => (
              <Card key={camp.id} className="bg-white border border-zinc-200 dark:border-zinc-800 dark:bg-zinc-900 flex flex-col justify-between shadow-xs">
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-3">
                    <img src={camp.companyLogo} className="size-9 rounded border shrink-0 object-cover" />
                    <div>
                      <h4 className="font-semibold text-xs leading-none text-zinc-900 dark:text-zinc-50">{camp.companyName}</h4>
                      <p className="text-[10px] text-zinc-400 mt-1">{camp.industry}</p>
                    </div>
                  </div>
                  <CardTitle className="text-sm font-bold mt-3 line-clamp-1">{camp.title}</CardTitle>
                </CardHeader>
                <CardContent className="py-2 space-y-3">
                  <p className="text-zinc-500 line-clamp-3">{camp.description}</p>
                  <div className="p-2 border rounded bg-zinc-50 dark:bg-zinc-950 dark:border-zinc-850">
                    <span className="text-[9px] uppercase font-bold text-zinc-400">Platform Required:</span>
                    <p className="font-semibold text-[10px] mt-0.5 text-zinc-800 dark:text-zinc-200">{camp.platform} ({camp.category})</p>
                  </div>
                </CardContent>
                <CardFooter className="border-t border-zinc-100 dark:border-zinc-800 pt-3 mt-4 justify-between">
                  <div>
                    <span className="text-[9px] text-zinc-400">Brief Escrow Budget</span>
                    <p className="font-bold text-sm text-zinc-900 dark:text-zinc-100">₹{camp.budget.toLocaleString()}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="xs" variant="outline" onClick={() => setSelectedCamp(camp)}>Read Brief</Button>
                    <Button size="xs" className="bg-zinc-900 text-zinc-50 dark:bg-zinc-50 dark:text-zinc-900" onClick={() => setSelectedCampForPitch(camp)}>Pitch Proposal</Button>
                  </div>
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* DETAILED BRIEF VIEW DIALOG SIMULATOR */}
      {selectedCamp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto text-xs">
          <Card className="max-w-xl w-full border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
            <CardHeader className="flex-row items-start justify-between border-b pb-3 dark:border-zinc-800">
              <div className="flex items-center gap-3">
                <img src={selectedCamp.companyLogo} className="size-10 rounded border object-cover" />
                <div>
                  <CardTitle className="text-sm font-bold">{selectedCamp.title}</CardTitle>
                  <p className="text-xs text-zinc-400">{selectedCamp.companyName} • {selectedCamp.industry}</p>
                </div>
              </div>
              <Button size="xs" variant="ghost" className="text-zinc-500 h-6" onClick={() => setSelectedCamp(null)}>Close [x]</Button>
            </CardHeader>
            <CardContent className="space-y-4 pt-4 text-zinc-600 dark:text-zinc-400">
              <div>
                <h4 className="font-bold text-zinc-800 dark:text-zinc-200 mb-1">Brief Description</h4>
                <p className="leading-relaxed">{selectedCamp.description}</p>
              </div>

              <div>
                <h4 className="font-bold text-zinc-800 dark:text-zinc-200 mb-1">Deliverables & Guidelines</h4>
                <p className="leading-relaxed">{selectedCamp.requirements}</p>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center bg-zinc-50 border rounded p-3 dark:bg-zinc-950">
                <div>
                  <span className="text-[9px] uppercase text-zinc-400 font-semibold">Budget Offer</span>
                  <p className="font-bold text-sm text-zinc-900 dark:text-zinc-100">₹{selectedCamp.budget.toLocaleString()}</p>
                </div>
                <div>
                  <span className="text-[9px] uppercase text-zinc-400 font-semibold">Platform Target</span>
                  <p className="font-bold text-sm text-zinc-900 dark:text-zinc-100">{selectedCamp.platform}</p>
                </div>
                <div>
                  <span className="text-[9px] uppercase text-zinc-400 font-semibold">Deadline</span>
                  <p className="font-bold text-sm text-zinc-900 dark:text-zinc-100">{selectedCamp.deadline}</p>
                </div>
              </div>
            </CardContent>
            <CardFooter className="border-t border-zinc-100 pt-3 dark:border-zinc-800 justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setSelectedCamp(null)}>Cancel</Button>
              <Button size="sm" className="bg-zinc-900 text-zinc-50 dark:bg-zinc-50 dark:text-zinc-900" onClick={() => {
                setSelectedCampForPitch(selectedCamp);
                setSelectedCamp(null);
              }}>Apply With Pitch</Button>
            </CardFooter>
          </Card>
        </div>
      )}

      {/* PITCH PROPOSAL DIALOG SIMULATOR */}
      {selectedCampForPitch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto text-xs">
          <Card className="max-w-md w-full border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
            <form onSubmit={handleSubmitProposal}>
              <CardHeader>
                <CardTitle className="text-sm font-bold">Pitch Proposal: {selectedCampForPitch.title}</CardTitle>
                <CardDescription>Provide details about how you plan to curate this sponsorship.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="pitch-text">Your Proposal Pitch</Label>
                  <Input 
                    id="pitch-text" 
                    placeholder="Describe your creative content approach..." 
                    value={proposalPitch} 
                    onChange={e => setProposalPitch(e.target.value)} 
                    required 
                  />
                  <p className="text-[9px] text-zinc-400">Mention delivery schedules, location details, or metrics.</p>
                </div>
              </CardContent>
              <CardFooter className="border-t pt-3 dark:border-zinc-800 justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setSelectedCampForPitch(null)}>Cancel</Button>
                <Button type="submit" className="bg-zinc-900 text-zinc-50 dark:bg-zinc-50 dark:text-zinc-900">Send Pitch</Button>
              </CardFooter>
            </form>
          </Card>
        </div>
      )}

      {/* 4. APPLICATIONS & DIRECT INVITES */}
      {view === "applications" && (
        <div className="space-y-6 text-xs">
          {/* Applications list */}
          <Card className="border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
            <CardHeader>
              <CardTitle className="text-sm font-bold">My Submitted Proposals</CardTitle>
              <CardDescription>Track the review progress of campaign applications.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {applications.length === 0 ? (
                <div className="text-center py-6 text-zinc-500">No applications launched. Explore brief guidelines first.</div>
              ) : (
                applications.map(app => {
                  const camp = campaigns.find(c => c.id === app.campaignId);
                  if (!camp) return null;
                  return (
                    <div key={app.id} className="p-3 border rounded-lg bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50 flex items-center justify-between gap-4">
                      <div>
                        <p className="font-bold text-zinc-900 dark:text-zinc-50">{camp.title}</p>
                        <p className="text-[10px] text-zinc-400">Brand: {camp.companyName} • Budget: ₹{camp.budget.toLocaleString()}</p>
                      </div>
                      <Badge className={`rounded text-[10px] font-bold ${
                        app.status === "hired" 
                          ? "bg-green-50 text-green-800 border-green-200" 
                          : app.status === "shortlisted" 
                          ? "bg-yellow-50 text-yellow-800 border-yellow-255" 
                          : "bg-zinc-100 text-zinc-800 border-zinc-200"
                      }`}>
                        {app.status}
                      </Badge>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>

          {/* Invitations Tracker */}
          <Card className="border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
            <CardHeader>
              <CardTitle className="text-sm font-bold">Direct Collaboration Proposals</CardTitle>
              <CardDescription>Brands can invite you directly through searching your profile stats.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {invitations.map(inv => {
                const camp = campaigns.find(c => c.id === inv.campaignId);
                if (!camp) return null;
                return (
                  <div key={inv.id} className="p-3 border rounded-lg bg-zinc-50 dark:border-zinc-850 dark:bg-zinc-900/50 flex items-center justify-between gap-4">
                    <div>
                      <p className="font-bold text-zinc-900 dark:text-zinc-50">{camp.title}</p>
                      <p className="text-[10px] text-zinc-400">Brand Partner: {camp.companyName} • Budget Offered: ₹{camp.budget.toLocaleString()}</p>
                    </div>
                    {inv.status === "sent" ? (
                      <div className="flex gap-2">
                        <Button size="xs" variant="outline" onClick={() => handleDeclineInvite(inv.id)}>Decline</Button>
                        <Button size="xs" className="bg-zinc-900 text-zinc-50" onClick={() => handleAcceptInvite(inv.id)}>Accept Offer</Button>
                      </div>
                    ) : (
                      <Badge variant="outline" className="text-[10px] rounded border-zinc-200 bg-zinc-100/50">
                        {inv.status}
                      </Badge>
                    )}
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>
      )}

      {/* 5. BRAND CHATS CONSOLE */}
      {view === "messages" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 border border-zinc-200 rounded-lg overflow-hidden bg-white dark:border-zinc-800 dark:bg-zinc-900 h-[600px] text-xs">
          {/* Active Contacts */}
          <div className="border-r border-zinc-200 dark:border-zinc-800 flex flex-col">
            <div className="p-4 border-b border-zinc-100 font-bold bg-zinc-50 dark:bg-zinc-950 dark:border-zinc-800 text-sm">Corporate Contacts</div>
            <div className="flex-1 overflow-y-auto">
              <div 
                onClick={() => setActiveChatBrand("brand-1")}
                className={`flex items-center gap-3 p-4 cursor-pointer hover:bg-zinc-50 ${activeChatBrand === "brand-1" ? "bg-zinc-100/70 font-semibold" : ""}`}
              >
                <div className="size-8 rounded bg-zinc-50 border overflow-hidden flex items-center justify-center">
                  <img src="https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&q=80&w=100" className="size-full object-cover" />
                </div>
                <div>
                  <p className="text-zinc-900 dark:text-zinc-100">FitFuel Nutrition</p>
                  <p className="text-[10px] text-zinc-400">Premium Partner</p>
                </div>
              </div>
            </div>
          </div>

          {/* Chat box */}
          <div className="lg:col-span-2 flex flex-col h-full bg-zinc-50/50 dark:bg-zinc-950/20">
            {activeChatBrand ? (
              <>
                <div className="p-4 border-b border-zinc-200 bg-white dark:bg-zinc-900 dark:border-zinc-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="size-8 rounded bg-zinc-50 border overflow-hidden">
                      <img src="https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&q=80&w=100" className="size-full object-cover" />
                    </div>
                    <div>
                      <h4 className="font-bold text-zinc-900 dark:text-zinc-100">FitFuel Nutrition</h4>
                      <p className="text-[10px] text-zinc-400">Active Campaign Manager</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-[10px] rounded">Chat Connected</Badge>
                </div>

                {/* Messages log */}
                <div className="flex-1 p-4 overflow-y-auto space-y-4">
                  {activeChatMessages.map(msg => {
                    const isBrand = msg.senderId === "brand-1";
                    return (
                      <div key={msg.id} className={`flex ${isBrand ? "justify-start" : "justify-end"}`}>
                        <div className={`p-3 rounded-lg max-w-[70%] leading-relaxed ${
                          isBrand 
                            ? "bg-white border border-zinc-200 text-zinc-800 dark:bg-zinc-900 dark:border-zinc-850 dark:text-zinc-100 rounded-bl-none" 
                            : "bg-zinc-900 text-zinc-50 dark:bg-zinc-50 dark:text-zinc-900 rounded-br-none"
                        }`}>
                          <p>{msg.message}</p>
                          <span className="text-[8px] text-zinc-400 block mt-1.5 text-right">
                            {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Chat input */}
                <div className="p-4 bg-white border-t border-zinc-200 dark:bg-zinc-900 dark:border-zinc-800 flex items-center gap-2">
                  <Button size="icon" variant="ghost" className="text-zinc-400" onClick={() => alert("Simulation attachment: Please upload post drafts or contracts.")}>
                    <PaperclipIcon className="size-4" />
                  </Button>
                  <Input 
                    placeholder="Type message to brand partner..." 
                    value={messageText} 
                    onChange={e => setMessageText(e.target.value)} 
                    onKeyDown={e => e.key === "Enter" && handleSendMessage()}
                  />
                  <Button size="icon" className="bg-zinc-900 text-zinc-50 dark:bg-zinc-50 dark:text-zinc-900" onClick={handleSendMessage}>
                    <SendIcon className="size-4" />
                  </Button>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-zinc-500">
                Select a corporate contact to start messages.
              </div>
            )}
          </div>
        </div>
      )}

      {/* 6. WALLET & INVOICES VIEW */}
      {view === "payments" && (
        <div className="grid gap-6 md:grid-cols-3 text-xs">
          
          {/* Invoice uploader form */}
          <Card className="border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
            <form onSubmit={handleUploadInvoice}>
              <CardHeader>
                <CardTitle className="text-sm font-bold">Submit Invoice & Payout</CardTitle>
                <CardDescription>File invoice for completed contract to request payment release from escrow.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="bank-details">Payout Bank Name & Account</Label>
                  <Input id="bank-details" placeholder="e.g. HDFC Bank - 50100983423..." value={payoutBank} onChange={e => setPayoutBank(e.target.value)} required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="inv-file">Upload PDF Invoice</Label>
                  <Input id="inv-file" type="file" className="cursor-pointer" value={invoiceFile} onChange={e => setInvoiceFile(e.target.value)} required />
                </div>
              </CardContent>
              <CardFooter>
                <Button type="submit" className="w-full bg-zinc-900 text-zinc-50 dark:bg-zinc-50 dark:text-zinc-900">File Invoice</Button>
              </CardFooter>
            </form>
          </Card>

          {/* Payment ledger list */}
          <Card className="md:col-span-2 border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
            <CardHeader>
              <CardTitle className="text-sm font-bold">Escrow Ledger Payments</CardTitle>
              <CardDescription>Payout timeline audits processed securely by system escrows.</CardDescription>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-zinc-200 text-zinc-400 font-semibold">
                    <th className="py-2">Deliverable Name</th>
                    <th className="py-2">Transaction Amount</th>
                    <th className="py-2">Timeline Status</th>
                    <th className="py-2 text-right">PDF receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-150">
                  {payments.map(pay => (
                    <tr key={pay.id}>
                      <td className="py-3">
                        <p className="font-semibold text-zinc-900 dark:text-zinc-50">Protein Shake Launch</p>
                        <p className="text-[10px] text-zinc-400">Ref: {pay.transactionId}</p>
                      </td>
                      <td className="py-3 font-bold text-zinc-900 dark:text-zinc-100">
                        ₹{pay.amount.toLocaleString()}
                      </td>
                      <td className="py-3">
                        <Badge variant="outline" className={`text-[10px] rounded ${pay.status === "released" ? "border-green-300 text-green-800" : "border-zinc-200 text-zinc-500"}`}>
                          {pay.status}
                        </Badge>
                      </td>
                      <td className="py-3 text-right">
                        <Button size="icon" variant="ghost" className="size-7" onClick={() => alert("Downloading PDF Invoice receipt...")}>
                          <FileTextIcon className="size-3.5" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>
      )}

    </div>
  );
}
