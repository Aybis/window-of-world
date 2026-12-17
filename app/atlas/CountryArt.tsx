import Image from "next/image";

export function CountryArt({ code, size }: { code: string; size: number }) {
  return (
    <Image
      className="bv-country-art"
      src={`/atlas/countries/${code.toLowerCase()}.jpg`}
      alt=""
      width={size}
      height={size}
      loading={size > 100 ? "eager" : "lazy"}
    />
  );
}
