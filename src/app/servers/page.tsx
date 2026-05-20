import { CategoryFilter } from "@/components/category-filter";
import { SearchBar } from "@/components/search-bar";
import { ServerCard } from "@/components/server-card";

const SAMPLE_SERVERS = [
  {
    id: "1",
    name: "filesystem",
    description: "Read and write files on the local filesystem",
    category: "Tools",
    installCommand: "npx @modelcontextprotocol/server-filesystem",
  },
  {
    id: "2",
    name: "github",
    description: "Interact with GitHub repositories, issues, and pull requests",
    category: "Integrations",
    installCommand: "npx @modelcontextprotocol/server-github",
  },
  {
    id: "3",
    name: "postgres",
    description: "Query and manage PostgreSQL databases",
    category: "Tools",
    installCommand: "npx @modelcontextprotocol/server-postgres",
  },
];

export function ServersPage() {
  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold">Browse Servers</h1>
      <div className="mb-8">
        <SearchBar />
      </div>
      <div className="flex gap-8">
        <aside className="w-48 shrink-0">
          <CategoryFilter />
        </aside>
        <div className="grid flex-1 grid-cols-1 gap-4 md:grid-cols-2">
          {SAMPLE_SERVERS.map((server) => (
            <ServerCard key={server.id} {...server} />
          ))}
        </div>
      </div>
    </div>
  );
}

export { ServersPage as default };
