import fs from "fs";
import { glob } from "glob";
import matter from "gray-matter";
import { z } from "zod";

// 1. Define the required YAML frontmatter schema
const FrontmatterSchema = z.object({
  title: z.string().min(1, "Title is required"),
  date: z.union([
    z.date(),
    z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"),
  ]),
  status: z.enum(["draft", "in-progress", "published"]),
  tags: z.array(z.string()).min(1, "At least one tag is required"),
});

// 2. Find all Markdown files (adjust path as needed)
const files = await glob("content/**/*.md");
let hasErrors = false;

for (const file of files) {
  const rawContent = fs.readFileSync(file, "utf-8");
  const { data, content } = matter(rawContent);

  // Validate YAML frontmatter
  const result = FrontmatterSchema.safeParse(data);
  if (!result.success) {
    console.error(`❌ YAML Error in ${file}:`);
    result.error.issues.forEach((issue) => {
      console.error(`   - ${issue.path.join(".")}: ${issue.message}`);
    });
    hasErrors = true;
  }

  // Optional: Validate Markdown body rules (e.g., must have an H1 heading)
  if (!/^#\s+.+/m.test(content)) {
    console.error(
      `❌ Markdown Error in ${file}: Missing top-level # H1 heading`,
    );
    hasErrors = true;
  }
}

if (hasErrors) {
  process.exit(1); // Fails the npm script for CI/CD or pre-commit hooks
} else {
  console.log(`✅ All ${files.length} Markdown files passed validation!`);
}
