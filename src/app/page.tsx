import { get_portfolio_data } from "@/lib/portfolio-data";
import { landingData } from "@/components/meridian/content";
import { Meridian } from "@/components/meridian/meridian";
import "./meridian.css";
import "./sunrise-loader.css";
import "./hero-editor.css";

export const revalidate = 60;

export default async function Home() {
  const data = await get_portfolio_data({ include_hidden: true });
  const visible = (row: { is_visible: boolean }) => row.is_visible;
  // Resolve project overrides server-side before filtering. No unpublished rows
  // are passed across the client boundary.
  return (
    <Meridian
      data={landingData({
        ...data,
        skills: data.skills.filter(visible),
        socials: data.socials.filter(visible),
        education: data.education.filter(visible),
        experiences: data.experiences.filter(visible),
      })}
    />
  );
}
