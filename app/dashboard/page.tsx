"use client";

import * as React from "react";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { AppSidebar } from "@/components/app-sidebar";
import { SiteHeader } from "@/components/site-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

// Import dashboards
import { DashboardAdmin } from "@/components/dashboard-admin";
import { DashboardBrand } from "@/components/dashboard-brand";
import { DashboardInfluencer } from "@/components/dashboard-influencer";

// Import mock data to seed local storage
import { 
  mockInfluencers, 
  mockCampaigns, 
  mockBrands, 
  initialApplications, 
  initialInvitations, 
  initialChats, 
  initialPayments, 
  initialReviews,
  Influencer,
  Campaign,
  Brand,
  ApplicationState,
  InvitationState,
  ChatMessage,
  WalletTransaction,
  RatingReview
} from "@/lib/mockData";

type RoleType = "master_admin" | "brand_owner" | "influencer";

function DashboardContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Read URL query parameters
  const urlRole = searchParams.get("role") as RoleType | null;
  const urlView = searchParams.get("view") || "overview";
  const urlInfId = searchParams.get("infId") || undefined;
  const urlInviteId = searchParams.get("inviteId") || undefined;
  const urlCampId = searchParams.get("campId") || undefined;
  const urlApplyId = searchParams.get("applyId") || undefined;

  // Active Role and Active View within the dashboard
  const [role, setRole] = useState<RoleType>("master_admin");
  const [activeView, setActiveView] = useState("overview");

  // Databases initialized in local storage for interactive sandbox
  const [influencers, setInfluencers] = useState<Influencer[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [applications, setApplications] = useState<ApplicationState[]>([]);
  const [invitations, setInvitations] = useState<InvitationState[]>([]);
  const [chats, setChats] = useState<ChatMessage[]>([]);
  const [payments, setPayments] = useState<WalletTransaction[]>([]);
  const [reviews, setReviews] = useState<RatingReview[]>([]);

  // 1. Initial State Seeding on Mount
  useEffect(() => {
    // Seed influencers
    const savedInfs = localStorage.getItem("db_influencers");
    if (savedInfs) {
      setInfluencers(JSON.parse(savedInfs));
    } else {
      localStorage.setItem("db_influencers", JSON.stringify(mockInfluencers));
      setInfluencers(mockInfluencers);
    }

    // Seed brands
    const savedBrands = localStorage.getItem("db_brands");
    if (savedBrands) {
      setBrands(JSON.parse(savedBrands));
    } else {
      localStorage.setItem("db_brands", JSON.stringify(mockBrands));
      setBrands(mockBrands);
    }

    // Seed campaigns
    const savedCamps = localStorage.getItem("db_campaigns");
    if (savedCamps) {
      setCampaigns(JSON.parse(savedCamps));
    } else {
      localStorage.setItem("db_campaigns", JSON.stringify(mockCampaigns));
      setCampaigns(mockCampaigns);
    }

    // Seed applications
    const savedApps = localStorage.getItem("db_applications");
    if (savedApps) {
      setApplications(JSON.parse(savedApps));
    } else {
      localStorage.setItem("db_applications", JSON.stringify(initialApplications));
      setApplications(initialApplications);
    }

    // Seed invitations
    const savedInvites = localStorage.getItem("db_invitations");
    if (savedInvites) {
      setInvitations(JSON.parse(savedInvites));
    } else {
      localStorage.setItem("db_invitations", JSON.stringify(initialInvitations));
      setInvitations(initialInvitations);
    }

    // Seed chats
    const savedChats = localStorage.getItem("db_chats");
    if (savedChats) {
      setChats(JSON.parse(savedChats));
    } else {
      localStorage.setItem("db_chats", JSON.stringify(initialChats));
      setChats(initialChats);
    }

    // Seed payments
    const savedPayments = localStorage.getItem("db_payments");
    if (savedPayments) {
      setPayments(JSON.parse(savedPayments));
    } else {
      localStorage.setItem("db_payments", JSON.stringify(initialPayments));
      setPayments(initialPayments);
    }

    // Seed reviews
    const savedReviews = localStorage.getItem("db_reviews");
    if (savedReviews) {
      setReviews(JSON.parse(savedReviews));
    } else {
      localStorage.setItem("db_reviews", JSON.stringify(initialReviews));
      setReviews(initialReviews);
    }

    // Resolve URL role
    if (urlRole) {
      setRole(urlRole);
    } else {
      const cachedRole = localStorage.getItem("userRole") as RoleType | null;
      if (cachedRole) setRole(cachedRole);
    }

    // Resolve URL view
    if (urlView) {
      setActiveView(urlView);
    }
  }, [urlRole, urlView]);

  // 2. Synchronize State to LocalStorage on modifications
  useEffect(() => {
    if (influencers.length > 0) localStorage.setItem("db_influencers", JSON.stringify(influencers));
  }, [influencers]);

  useEffect(() => {
    if (brands.length > 0) localStorage.setItem("db_brands", JSON.stringify(brands));
  }, [brands]);

  useEffect(() => {
    if (campaigns.length > 0) localStorage.setItem("db_campaigns", JSON.stringify(campaigns));
  }, [campaigns]);

  useEffect(() => {
    if (applications.length > 0) localStorage.setItem("db_applications", JSON.stringify(applications));
  }, [applications]);

  useEffect(() => {
    if (invitations.length > 0) localStorage.setItem("db_invitations", JSON.stringify(invitations));
  }, [invitations]);

  useEffect(() => {
    if (chats.length > 0) localStorage.setItem("db_chats", JSON.stringify(chats));
  }, [chats]);

  useEffect(() => {
    if (payments.length > 0) localStorage.setItem("db_payments", JSON.stringify(payments));
  }, [payments]);

  useEffect(() => {
    if (reviews.length > 0) localStorage.setItem("db_reviews", JSON.stringify(reviews));
  }, [reviews]);

  // Handle role switcher triggers
  const handleRoleChange = (newRole: RoleType) => {
    setRole(newRole);
    setActiveView("overview");
    localStorage.setItem("userRole", newRole);
    router.push(`/dashboard?role=${newRole}`);
  };

  const getRoleLabel = () => {
    switch (role) {
      case "master_admin": return "Master Admin Control Panel";
      case "brand_owner": return "Brand Owner Operations Portal";
      case "influencer": return "Influencer / Creator Studio";
      default: return "Dashboard";
    }
  };

  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
          "--header-height": "calc(var(--spacing) * 12)",
        } as React.CSSProperties
      }
    >
      <AppSidebar 
        role={role} 
        activeView={activeView} 
        onViewChange={setActiveView} 
        variant="inset" 
      />
      <SidebarInset>
        
        {/* Navigation header row */}
        <header className="flex h-(--header-height) shrink-0 items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-6">
          <div className="flex items-center gap-2">
            <h1 className="text-sm font-bold text-zinc-900 dark:text-zinc-50">{getRoleLabel()}</h1>
          </div>
          
          {/* Quick sandbox switch dropdown */}
          <div className="flex items-center gap-2 text-xs">
            <Label htmlFor="sandbox-role-switch" className="text-zinc-400 font-semibold uppercase text-[10px]">Quick Sandbox Role Switcher:</Label>
            <Select value={role} onValueChange={(val) => handleRoleChange(val as RoleType)}>
              <SelectTrigger id="sandbox-role-switch" className="h-8 w-44 border border-zinc-200 bg-white text-zinc-900 dark:bg-zinc-900 dark:text-zinc-100 dark:border-zinc-850">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="master_admin">Master Admin</SelectItem>
                <SelectItem value="brand_owner">Brand Owner</SelectItem>
                <SelectItem value="influencer">Influencer / Creator</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </header>

        <div className="flex flex-1 flex-col">
          {role === "master_admin" && (
            <DashboardAdmin
              view={activeView}
              influencers={influencers}
              brands={brands}
              campaigns={campaigns}
              payments={payments}
              setInfluencers={setInfluencers}
              setBrands={setBrands}
              setCampaigns={setCampaigns}
              setPayments={setPayments}
            />
          )}

          {role === "brand_owner" && (
            <DashboardBrand
              view={activeView}
              setView={setActiveView}
              influencers={influencers}
              campaigns={campaigns}
              setCampaigns={setCampaigns}
              applications={applications}
              setApplications={setApplications}
              invitations={invitations}
              setInvitations={setInvitations}
              chats={chats}
              setChats={setChats}
              payments={payments}
              setPayments={setPayments}
              reviews={reviews}
              setReviews={setReviews}
              initialInviteId={urlInviteId}
              initialInfId={urlInfId}
            />
          )}

          {role === "influencer" && (
            <DashboardInfluencer
              view={activeView}
              setView={setActiveView}
              campaigns={campaigns}
              applications={applications}
              setApplications={setApplications}
              invitations={invitations}
              setInvitations={setInvitations}
              chats={chats}
              setChats={setChats}
              payments={payments}
              setPayments={setPayments}
              initialCampId={urlCampId}
              initialApplyId={urlApplyId}
            />
          )}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

export default function Page() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950 text-xs text-zinc-500">
        Loading Influenz Sandbox Console...
      </div>
    }>
      <DashboardContent />
    </Suspense>
  );
}
