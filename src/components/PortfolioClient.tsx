"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { SiteContent } from "@/types/content";
import { AdminProvider, useAdmin } from "@/components/admin/AdminContext";
import AdminBar from "@/components/admin/AdminBar";
import Navbar from "@/components/sections/Navbar";
import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Skills from "@/components/sections/Skills";
import Technologies from "@/components/sections/Technologies";
import Experience from "@/components/sections/Experience";
import Achievements from "@/components/sections/Achievements";
import Certificates from "@/components/sections/Certificates";
import Contact from "@/components/sections/Contact";
import Footer from "@/components/sections/Footer";
import BackToTop from "@/components/sections/BackToTop";

function PortfolioInner() {
  const { isAdmin, editMode } = useAdmin();

  useEffect(() => {
    document.body.classList.toggle("admin-active", isAdmin);
    document.body.classList.toggle("admin-edit-mode", editMode);
    return () => {
      document.body.classList.remove("admin-active", "admin-edit-mode");
    };
  }, [isAdmin, editMode]);

  return (
    <>
      {isAdmin && <AdminBar />}
      <div style={{ paddingTop: isAdmin ? "44px" : "0" }}>
        <Navbar />
        <main>
          <Hero />
          <About />
          <Skills />
          <Technologies />
          <Experience />
          <Achievements />
          <Certificates />
          <Contact />
        </main>
        <Footer />
        <BackToTop />
      </div>
    </>
  );
}

export default function PortfolioClient({
  initialContent,
}: {
  initialContent: SiteContent;
}) {
  return (
    <AdminProvider initialContent={initialContent}>
      <PortfolioInner />
    </AdminProvider>
  );
}
