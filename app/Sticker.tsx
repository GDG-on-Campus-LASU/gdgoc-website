export function Arches() {
  return (
    <svg className="arches" viewBox="0 0 130 28" fill="none" aria-hidden="true">
      <path
        d="M1 3c0 27 32 27 32 0 0 27 32 27 32 0 0 27 32 27 32 0 0 27 32 27 32 0"
        stroke="currentColor"
        strokeWidth="2.3"
      />
    </svg>
  );
}

export function Sticker({
  type,
}: {
  type: "star" | "code" | "orbit" | "people" | "phone" | "cloud" | "design";
}) {
  const paths = {
    star: "M32 3v58M3 32h58M11 11l42 42m0-42L11 53",
    code: "M21 14 4 32l17 18m22-36 17 18-17 18M39 7 25 57",
    orbit:
      "M32 4a28 28 0 1 0 0 56 28 28 0 0 0 0-56Zm0 0c-18 0-18 56 0 56s18-56 0-56ZM6 23h52M6 41h52",
    people:
      "M24 14a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm-18 40v-4a18 18 0 0 1 36 0v4Zm38-39a8 8 0 0 1 0 16m2 8a14 14 0 0 1 12 13v2",
    phone:
      "M23 5h18a6 6 0 0 1 6 6v42a6 6 0 0 1-6 6H23a6 6 0 0 1-6-6V11a6 6 0 0 1 6-6Zm6 8h6m-5 38h4",
    cloud: "M18 50a12 12 0 1 1 0-24 15 15 0 0 1 29-2h2a13 13 0 1 1 0 26Z",
    design: "M8 9h48v46H8Zm0 13h48M20 36h24m-24 9h13",
  };
  return (
    <svg className={`sticker sticker-${type}`} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path
        d={paths[type]}
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
