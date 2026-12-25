"use client";

import { Birds } from "./scenery";
import { useRef, useState } from "react";
import {
  ArrowUpRight,
  Copy,
  Check,
  Sunrise,
  X,
  ArrowDownToLine,
} from "lucide-react";
import type { PortfolioData } from "@/lib/portfolio-data";
import * as analytics from "@/lib/analytics";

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
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const wa = profile.whatsapp_number.replace(/\D/g, "");
  const text = name.trim()
    ? "Hi Mohit! I’m " + name.trim() + ".\n\n" + message.trim()
    : message.trim();
  const composer = useRef<HTMLDialogElement>(null);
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
                    !(s.platform === "whatsapp" && wa),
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
              {wa && (
                <button
                  aria-haspopup="dialog"
                  onClick={() => composer.current?.showModal()}
                >
                  WhatsApp <ArrowUpRight size={14} />
                </button>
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
      {wa && (
        <dialog
          className="mk-composer"
          ref={composer}
          aria-label="Message me on WhatsApp"
          onClick={(e) => {
            if (e.target === e.currentTarget) composer.current?.close();
          }}
        >
          <div>
            <form method="dialog">
              <button aria-label="Close">
                <X size={20} />
              </button>
            </form>
            <h3>Say hello on WhatsApp</h3>
            <input
              aria-label="Your name"
              placeholder="Your name (optional)"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <textarea
              aria-label="Message"
              placeholder="What’s on your mind?"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <a
              className="mk-button"
              target="_blank"
              rel="noopener noreferrer"
              href={"https://wa.me/" + wa + "?text=" + encodeURIComponent(text)}
              onClick={() =>
                analytics.trackContactFormSubmit(name || "Visitor", "whatsapp")
              }
            >
              Open WhatsApp <ArrowUpRight size={16} />
            </a>
          </div>
        </dialog>
      )}
    </footer>
  );
}
