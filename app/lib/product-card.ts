import { compactText } from "./seo.ts";

function sizeLabel(match: RegExpMatchArray | null) {
  return match ? match[1] + "″" : undefined;
}

export function productCardCopy(title: string, category: string) {
  const size = title.match(/\b(\d{1,2}(?:\.\d+)?)\s*(?:["″]|(?:inches|inch|in)\b)/i);
  const refresh = title.match(/\b(\d{2,3})\s*hz\b/i);
  const resolutions: Array<[string, RegExp]> = [
    ["4K UHD", /\b(?:3840\s*[×x]\s*2160|4k)\b/i],
    ["1440p", /\b(?:2560\s*[×x]\s*1440|1440p|qhd)\b/i],
    ["1080p", /\b(?:1920\s*[×x]\s*1080|1080p|full[\s-]hd|fhd)\b/i],
  ];
  const resolution = resolutions.find(([, pattern]) => pattern.test(title))?.[0];
  const capacity = title.match(/\b(\d+(?:\.\d+)?)\s*(TB|GB)\b/i);
  const storage = title.match(/\b(\d+(?:\.\d+)?)\s*(TB|GB)\s*(?:SSD|Storage|ROM|eMMC)\b/i);
  const ram = title.match(/\b(\d+)\s*GB\s*RAM\b/i);
  let start: number | undefined;
  let specs: Array<string | undefined> = [];

  if (category === "Monitors" || category === "TVs") {
    specs = [sizeLabel(size), resolution, refresh ? refresh[1] + " Hz" : undefined];
    start = title.match(/\s+(?:computer monitor\s+)?\d+(?:\.\d+)?\s*(?:cm\b|["″]|(?:inches|inch|in)\b)/i)?.index;
  } else if (category === "Laptops" || category === "Phones" || category === "Tablets") {
    specs = [
      sizeLabel(size),
      ram ? ram[1] + " GB RAM" : undefined,
      storage ? storage[1] + " " + storage[2].toUpperCase() : undefined,
    ];
    start = size?.index;
  } else if (category === "SSDs") {
    specs = [
      capacity ? capacity[1] + " " + capacity[2].toUpperCase() : undefined,
      /\bnvme\b/i.test(title) ? "NVMe" : /\bsata\b/i.test(title) ? "SATA" : undefined,
      /\bm\.2\b/i.test(title) ? "M.2" : undefined,
    ];
    start = capacity?.index;
  }

  const prefix = start === undefined ? "" : title.slice(0, start).replace(/[\s,;:–-]+$/, "");
  return {
    name: compactText(prefix.length >= 12 ? prefix : title, 62),
    specs: specs.filter(Boolean).join(" · "),
  };
}
