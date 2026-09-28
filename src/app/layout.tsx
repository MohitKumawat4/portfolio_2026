import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://mohitkumawat.in"),
  title: "Mohit Kumawat — Full Stack & Front-End Developer | mohitkumawat.in",
  description: "Mohit Kumawat is a Full Stack & Front-End Developer from Jaipur, India. Specializing in modern web applications, Next.js, React, 3D WebGL experiences, and scalable cloud solutions.",
  keywords: [
    "Mohit Kumawat developer",
    "Mohit Kumawat software engineer",
    "Mohit Kumawat",
    "Mohit Kumawat full stack developer",
    "Mohit Kumawat front end developer",
    "Mohit Kumawat portfolio",
    "Mohit Kumawat web developer India",
    "Mohit Kumawat Jaipur",
    "Mohit Kumawat Rajasthan developer",
    "mohitkumawat.in",
    "hire full stack developer India",
    "hire front end developer Jaipur",
    "Next.js developer India",
    "React developer freelance",
    "Three.js developer",
    "WebGL 3D portfolio developer",
    "SaaS developer India",
    "Node.js developer",
    "freelance web developer India",
    "freelance web developer Jaipur",
    "custom web application developer",
    "Mohit Kumawat programmer",
    "Mohit Kumawat coder",
    "Mohit Kumawat GitHub",
    "Mohit Kumawat SDE",
    "Mohit Kumawat freelance",
    "Mohit Kumawat hire",
    "Mohit Kumawat India developer",
    "best web developer Jaipur",
    "best full stack developer India",
    "web developer near me India",
    "hire React developer India",
    "hire Next.js developer freelance",
    "Vercel deployment expert",
    "Supabase developer India",
    "cloud deployment specialist India",
    "startup MVP developer India",
    "startup web developer freelance",
    "e-commerce developer India",
    "payment gateway developer Razorpay",
    "admin panel developer",
    "dashboard developer India",
    "TypeScript expert India",
    "MongoDB PostgreSQL developer",
    "Docker AWS DevOps India",
    "REST API developer India",
    "Mohit Kumawat LinkedIn",
  ],
  authors: [{ name: "Mohit Kumawat", url: "https://mohitkumawat.in" }],
  creator: "Mohit Kumawat",
  publisher: "Mohit Kumawat",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://mohitkumawat.in",
    siteName: "Mohit Kumawat — Full Stack Developer",
    title: "Mohit Kumawat — Full Stack & Front-End Developer",
    description: "Software engineer and front-end developer building high-performance web applications and 3D web experiences. Based in Jaipur, India, available worldwide.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Mohit Kumawat — Full Stack & Front-End Developer",
    description: "Software engineer building web apps, 3D experiences, and modern SaaS platforms. Based in India.",
    creator: "@MohitKumawat4",
  },
  alternates: {
    canonical: "https://mohitkumawat.in",
  },
  category: "Technology",
  formatDetection: {
    email: true,
    address: true,
    telephone: true,
  },
  icons: {
    icon: "/mk.png",
    shortcut: "/mk.png",
    apple: "/mk.png",
  },
  other: {
    "profile:first_name": "Mohit",
    "profile:last_name": "Kumawat",
    "profile:username": "MohitKumawat4",
    "contact:phone_number": "+91 97727 77565",
    "contact:email": "mohitkumawat23564@gmail.com",
    "contact:address": "Jaipur, Rajasthan, India",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Structured JSON-LD representation of Mohit Kumawat
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": "https://mohitkumawat.in/#person",
    name: "Mohit Kumawat",
    alternateName: ["Mohit Kumawat"],
    givenName: "Mohit",
    familyName: "Kumawat",
    url: "https://mohitkumawat.in",
    image: "https://mohitkumawat.in/mk.png",
    jobTitle: "Front-end & Full Stack Developer",
    description: "Mohit Kumawat is a software engineer and front-end developer from Jaipur, Rajasthan, India specializing in modern web applications, 3D interactive interfaces, and scalable full-stack development.",
    email: "mohitkumawat23564@gmail.com",
    telephone: "+919772777565",
    nationality: { "@type": "Country", name: "India" },
    alumniOf: {
      "@type": "EducationalOrganization",
      name: "Sri Balaji College of Engineering and Technology",
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: "Jaipur",
      addressRegion: "Rajasthan",
      addressCountry: "IN",
    },
    sameAs: [
      "https://github.com/MohitKumawat4",
      "https://www.linkedin.com/in/mohit-kumawat",
    ],
    knowsAbout: [
      "Full Stack Web Development",
      "Front-End Engineering",
      "React",
      "Next.js",
      "Three.js",
      "React Three Fiber",
      "TypeScript",
      "Node.js",
      "Express.js",
      "PostgreSQL",
      "Supabase",
      "MongoDB",
    ],
    hasOccupation: {
      "@type": "Occupation",
      name: "Software Developer",
      occupationalCategory: "15-1252.00",
      skills: "JavaScript, TypeScript, React, Next.js, Node.js, Three.js, Tailwind CSS",
    },
    worksFor: {
      "@type": "Organization",
      name: "LawDocs.in",
      url: "https://lawdocs.in",
    },
  };

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": "https://mohitkumawat.in/#website",
    url: "https://mohitkumawat.in",
    name: "Mohit Kumawat — Front-end & Full Stack Developer Portfolio",
    description: "Portfolio of Mohit Kumawat, a software engineer specializing in front-end development, 3D web experiences, and full stack applications.",
    publisher: { "@id": "https://mohitkumawat.in/#person" },
    inLanguage: "en-US",
  };

  const servicesJsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": "https://mohitkumawat.in/#services",
    name: "Mohit Kumawat — Web Development Services",
    provider: { "@id": "https://mohitkumawat.in/#person" },
    areaServed: { "@type": "Country", name: "Worldwide" },
    serviceType: "Software Development",
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Development Services",
      itemListElement: [
        { "@type": "Offer", itemOffered: { "@type": "Service", name: "Custom Website Development", description: "Full-stack web applications using Next.js, React, Node.js, TypeScript" } },
        { "@type": "Offer", itemOffered: { "@type": "Service", name: "Interactive 3D Web Experiences", description: "Immersive 3D interactive web experiences using Three.js and React Three Fiber" } },
        { "@type": "Offer", itemOffered: { "@type": "Service", name: "API & Backend Development", description: "Robust REST APIs, database schemas, and real-time state synchronization" } },
        { "@type": "Offer", itemOffered: { "@type": "Service", name: "Modern Responsive UI", description: "Tailwind CSS, sleek micro-interactions, and performant user interfaces" } },
      ],
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://mohitkumawat.in" },
    ],
  };

  const gaId = process.env.NEXT_PUBLIC_GA_ID;

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png" />
        <link rel="icon" type="image/png" sizes="512x512" href="/icon-512.png" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#0a0a0a" />
        <link rel="canonical" href="https://mohitkumawat.in" />
        <link rel="preload" href="/assets/hero-poster.jpg" as="image" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(servicesJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
        />
      </head>
      <body className="antialiased" suppressHydrationWarning>
        {/* Google Analytics - configured via NEXT_PUBLIC_GA_ID */}
        {gaId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
              strategy="afterInteractive"
            />
            <Script id="google-analytics" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${gaId}');
              `}
            </Script>
          </>
        )}
        {children}
      </body>
    </html>
  );
}
