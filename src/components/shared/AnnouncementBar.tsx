import { Truck, ShieldCheck, Gem } from "lucide-react";

export default function AnnouncementBar() {
  const items = [
    {
      icon: Truck,
      text: "Free Delivery All Over Pakistan",
    },
    {
      icon: ShieldCheck,
      text: "7 Days Money-Back Warranty",
    },
    {
      icon: Gem,
      text: "100% Original & Premium Quality",
    },
  ];

  const repeatedSets = [0, 1, 2, 3];

  return (
    <div className="relative z-50 w-full overflow-hidden bg-[#14110E] text-[#EFE7DC] border-b border-[#2B241E] select-none">
      <div className="flex w-max animate-marquee py-2 items-center">
        {repeatedSets.map((setIndex) => (
          <div key={setIndex} className="flex items-center space-x-8 shrink-0 px-4">
            {items.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div key={idx} className="flex items-center gap-2">
                  <Icon className="h-3.5 w-3.5 text-[#D6B47C] shrink-0" />
                  <span className="text-[11px] font-normal tracking-[0.06em] font-sans text-[#EAE1D5]">
                    {item.text}
                  </span>
                  <span className="text-[#4A3F35] ml-6 text-[10px]">|</span>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
