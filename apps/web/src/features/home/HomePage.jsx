import { useState } from "react";
import { EventsEmptyState } from "@/features/home/components/EventsEmptyState";
import { HeroBanner } from "@/features/home/components/HeroBanner";

export function HomePage() {
  const [activeCategory, setActiveCategory] = useState("All");

  return (
    <div className="space-y-12">
      <HeroBanner />
      <EventsEmptyState
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
      />
    </div>
  );
}
