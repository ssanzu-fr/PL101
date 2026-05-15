import React from "react";
import Navbar from "@/components/Navbar";
import { User } from "lucide-react";

import joshImg from "@/assets/team/aldrin.jpg";
import cmImg from "@/assets/team/mark.jpg";
import mjImg from "@/assets/team/marc.jpg";
import hassururImg from "@/assets/team/eixer.jpg";
import windelImg from "@/assets/team/john.jpg";

const TEAM = [
  { id: 1, name: "MJ Lopez", role: "Frontend", photo: joshImg },
  { id: 2, name: "Luxes", role: "Backend", photo: cmImg },
  { id: 3, name: "Mr.Hassuru", role: "Ui/UX designer", photo: mjImg },
  { id: 4, name: "Soprono", role: "CLI", photo: hassururImg },
  { id: 5, name: "Frank Miano", role: "VB", photo: windelImg },
];

export default function About() {
  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: "#020817" }}
    >
      <Navbar />
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-12">
        {/* Title */}
        <h1
          className="text-6xl font-black tracking-tighter text-white mb-1 leading-none"
          style={{ fontWeight: 900, letterSpacing: "-0.03em" }}
          data-testid="text-about-title"
        >
          ABOUT{" "}
          <span
            style={{
              background: "linear-gradient(135deg, #2563eb, #06b6d4)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            SOXIA
          </span>
        </h1>
        <p
          className="text-sm italic text-blue-400 mb-12"
          data-testid="text-about-subtitle"
        >
          And The Team Behind it
        </p>

        {/* What is SOXIA */}
        <section className="mb-6">
          <div
            className="rounded-2xl p-6"
            style={{
              background: "rgba(37,99,235,0.07)",
              border: "1px solid rgba(37,99,235,0.25)",
              backdropFilter: "blur(12px)",
            }}
          >
            <h2
              className="text-base font-semibold text-white mb-3 flex items-center gap-2"
              data-testid="text-what-is-title"
            >
              <span
                className="inline-block w-1.5 h-4 rounded-full"
                style={{
                  background: "linear-gradient(180deg, #2563eb, #06b6d4)",
                }}
              />
              What is SOXIA?
            </h2>
            <p
              className="text-sm text-blue-200 leading-relaxed"
              data-testid="text-what-is-body"
            >
              SOXIA is a community-driven business discovery platform that
              connects local entrepreneurs and service providers with the people
              who need them. Whether you're looking for a neighborhood coffee
              shop, a freelance designer, or a trusted repair service, SOXIA
              makes finding and featuring businesses simple, fast, and
              accessible for everyone. We believe great businesses deserve to be
              found — and great customers deserve easy access to them.
            </p>
          </div>
        </section>

        {/* Goal */}
        <section className="mb-10">
          <div
            className="rounded-2xl p-6"
            style={{
              background: "rgba(37,99,235,0.07)",
              border: "1px solid rgba(37,99,235,0.25)",
              backdropFilter: "blur(12px)",
            }}
          >
            <h2
              className="text-base font-semibold text-white mb-3 flex items-center gap-2"
              data-testid="text-goal-title"
            >
              <span
                className="inline-block w-1.5 h-4 rounded-full"
                style={{
                  background: "linear-gradient(180deg, #2563eb, #06b6d4)",
                }}
              />
              What is SOXIA's goal?
            </h2>
            <p
              className="text-sm text-blue-200 leading-relaxed"
              data-testid="text-goal-body"
            >
              Our goal is to build a trusted, searchable directory where
              business owners can register their presence and users can explore
              services in their area with confidence. We aim to lower the
              barrier to discovery for small and medium businesses, foster local
              economic growth, and create a platform where every listing is
              meaningful, up-to-date, and easy to find. SOXIA is built on the
              belief that community connections drive real value for everyone
              involved.
            </p>
          </div>
        </section>

        {/* Team */}
        <section>
          <h2
            className="text-base font-semibold text-white mb-6 flex items-center gap-2"
            data-testid="text-team-title"
          >
            <span
              className="inline-block w-1.5 h-4 rounded-full"
              style={{
                background: "linear-gradient(180deg, #2563eb, #06b6d4)",
              }}
            />
            The Team:
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {TEAM.map((member) => (
              <div
                key={member.id}
                data-testid={`card-team-${member.id}`}
                className="flex items-center gap-3 rounded-2xl p-4 transition-all hover:scale-[1.02]"
                style={{
                  background: "rgba(37,99,235,0.07)",
                  border: "1px solid rgba(37,99,235,0.2)",
                  backdropFilter: "blur(12px)",
                  boxShadow: "0 0 16px rgba(6,182,212,0.05)",
                }}
              >
                {/* Avatar */}
                <div
                  className="w-11 h-11 rounded-full overflow-hidden shrink-0"
                  style={{
                    border: "2px solid rgba(6,182,212,0.4)",
                    boxShadow: "0 0 10px rgba(6,182,212,0.2)",
                  }}
                >
                  {member.photo ? (
                    <img
                      src={member.photo}
                      alt={member.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div
                      className="w-full h-full flex items-center justify-center"
                      style={{ background: "rgba(37,99,235,0.2)" }}
                    >
                      <User size={16} className="text-blue-400" />
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="min-w-0">
                  <p
                    className="text-sm font-semibold text-white truncate"
                    data-testid={`text-member-name-${member.id}`}
                  >
                    {member.name}
                  </p>
                  <p
                    className="text-xs text-cyan-400 truncate"
                    data-testid={`text-member-role-${member.id}`}
                  >
                    {member.role}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
