import fs from "fs";
import path from "path";

const moduleName = process.argv[2];
if (!moduleName) {
  console.error("❌ Module name required!");
  process.exit(1);
}

const pascalName = moduleName.charAt(0).toUpperCase() + moduleName.slice(1);

const folder = path.resolve(`src/pages/${moduleName}`);
if (!fs.existsSync(folder)) fs.mkdirSync(folder);

const pageContent = `
import DataTable from "@/compos/DataTable";

export default function ${pascalName}Page() {
  return (
    <DataTable
      api="/${moduleName}/list"
      bootstrapApi="/${moduleName}/bootstrap"
      tabledata={{}}
    />
  );
}
`;

fs.writeFileSync(`${folder}/${pascalName}Page.tsx`, pageContent);
