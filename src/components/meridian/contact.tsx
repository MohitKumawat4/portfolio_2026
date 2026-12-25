"use client";

import { Birds } from "./scenery";
import { useState } from "react";
import {
  ArrowUpRight,
  Copy,
  Check,
  Sunrise,
  ArrowDownToLine,
} from "lucide-react";
import type { PortfolioData } from "@/lib/portfolio-data";
import * as analytics from "@/lib/analytics";
import { build_whatsapp_url } from "./content";

function CopyLink({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState("idle");
  return (
    <button
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setState("copied");
          setTimeout(() => setState("idle"), 2400);
        } catch {
          setState("manual");
        }
      }}
    >
      {state === "copied" ? (
        <>
          Copied <Check size={14} />
        </>
      ) : state === "manual" ? (
        text
      ) : (
        <>
          {label} <Copy size={14} />
        </>
      )}
    </button>
  );
}

function LakeMorning() {
  return (
    <div className="mk-morning" aria-hidden="true">
      <div className="mk-sunrise" />
      <div className="mk-solar-disc" />
      <Birds />
      <div className="mk-lake-view">
        <div className="mk-aravalli" />
        <div className="mk-morning-mist" />
        <div className="mk-water" />
        <div className="mk-palace">
          <div className="mk-reflection" />
        </div>
      </div>
    </div>
  );
}

export function Contact({ profile, socials }: PortfolioData) {
  const whatsapp_href = build_whatsapp_url(profile.whatsapp_number);
  return (
    <footer data-scene="footer" className="mk-end">
      <span className="mk-arrival" id="hire" aria-hidden="true" />
      <span className="mk-arrival" id="contact" aria-hidden="true" />
      <div className="mk-goodbye">
        <section className="mk-postmark">
          <LakeMorning />
          <div className="mk-from">
            <span className="mk-micro">05 &nbsp; / &nbsp; Contact</span>
            <span>
              <Sunrise size={23} strokeWidth={1.45} /> Jaipur, India
            </span>
          </div>
          <h2>
            Say <i>hello.</i>
          </h2>
          <div className="mk-reach">
            <a className="mk-email" href={"mailto:" + profile.email}>
              {profile.email} <ArrowUpRight />
            </a>
            <div className="mk-socials">
              {socials
                .filter(
                  (s) =>
                    s.platform !== "email" &&
                    !(s.platform === "whatsapp" && whatsapp_href),
                )
                .map((s) =>
                  s.action === "copy" ? (
                    <CopyLink key={s.id} text={s.href} label={s.name} />
                  ) : (
                    <a
                      key={s.id}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {s.name}
                      <ArrowUpRight size={14} />
                    </a>
                  ),
                )}
              {whatsapp_href && (
                <a
                  href={whatsapp_href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    analytics.trackContactFormSubmit("Visitor", "whatsapp")
                  }
                >
                  WhatsApp <ArrowUpRight size={14} />
                </a>
              )}
            </div>
            <div className="mk-options">
              <CopyLink label="Copy email" text={profile.email} />
              <a
                href={profile.resume_url}
                target="_blank"
                rel="noopener noreferrer"
              >
                Résumé <ArrowDownToLine size={15} />
              </a>
              {profile.booking_url && (
                <a
                  href={profile.booking_url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Book a call <ArrowUpRight size={15} />
                </a>
              )}
            </div>
          </div>
        </section>
      </div>
      <div className="mk-signoff">
        <div className="mk-colophon">
          <span>
            © {new Date().getFullYear()} {profile.name}
          </span>
          <a href="#home">Back to start ↑</a>
        </div>
      </div>
    </footer>
  );
}
