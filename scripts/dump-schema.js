#!/usr/bin/env node
/**
 * Database Schema Dump Script
 * ─────────────────────────────
 * Connects to the live PostgreSQL database and exports
 * a complete, human-readable Markdown file with:
 *   • Enum types
 *   • Every table with columns, types, nullability, defaults
 *   • Primary keys, foreign keys, unique constraints, check constraints
 *   • All indexes (unique + non-unique)
 *   • A Mermaid ER diagram of relationships
 *
 * Usage:  node scripts/dump-schema.js
 *         npm run schema
 */

require("dotenv").config();
const pgp = require("pg-promise")();
const fs = require("fs");
const path = require("path");

const db = pgp(process.env.DATABASE_URL);

// ────────────────────────────────────────────────
// Query helpers
// ────────────────────────────────────────────────
const Q = {
    tables: `
        SELECT table_name
        FROM information_schema.tables
        WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
        ORDER BY table_name`,

    enums: `
        SELECT t.typname  AS enum_name,
               array_agg(e.enumlabel ORDER BY e.enumsortorder) AS enum_values
        FROM pg_type t
        JOIN pg_enum e ON t.oid = e.enumtypid
        JOIN pg_namespace n ON n.oid = t.typnamespace
        WHERE n.nspname = 'public'
        GROUP BY t.typname
        ORDER BY t.typname`,

    columns: `
        SELECT column_name, data_type, udt_name,
               character_maximum_length, numeric_precision, numeric_scale,
               is_nullable, column_default
        FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = $1
        ORDER BY ordinal_position`,

    primaryKey: `
        SELECT a.attname AS column_name
        FROM pg_index i
        JOIN pg_attribute a ON a.attrelid = i.indrelid AND a.attnum = ANY(i.indkey)
        WHERE i.indrelid = $1::regclass AND i.indisprimary`,

    foreignKeys: `
        SELECT kcu.column_name,
               ccu.table_name  AS ref_table,
               ccu.column_name AS ref_column,
               tc.constraint_name,
               rc.update_rule,
               rc.delete_rule
        FROM information_schema.table_constraints      tc
        JOIN information_schema.key_column_usage        kcu ON tc.constraint_name = kcu.constraint_name AND tc.table_schema = kcu.table_schema
        JOIN information_schema.constraint_column_usage ccu ON ccu.constraint_name = tc.constraint_name AND ccu.table_schema = tc.table_schema
        LEFT JOIN information_schema.referential_constraints rc ON rc.constraint_name = tc.constraint_name AND rc.constraint_schema = tc.table_schema
        WHERE tc.constraint_type = 'FOREIGN KEY'
          AND tc.table_name = $1
          AND tc.table_schema = 'public'
        ORDER BY kcu.column_name`,

    uniqueConstraints: `
        SELECT tc.constraint_name,
               string_agg(kcu.column_name, ', ' ORDER BY kcu.ordinal_position) AS columns
        FROM information_schema.table_constraints tc
        JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name AND tc.table_schema = kcu.table_schema
        WHERE tc.constraint_type = 'UNIQUE'
          AND tc.table_name   = $1
          AND tc.table_schema = 'public'
        GROUP BY tc.constraint_name`,

    checkConstraints: `
        SELECT tc.constraint_name,
               cc.check_clause
        FROM information_schema.table_constraints tc
        JOIN information_schema.check_constraints cc ON tc.constraint_name = cc.constraint_name AND tc.constraint_schema = cc.constraint_schema
        WHERE tc.constraint_type = 'CHECK'
          AND tc.table_name   = $1
          AND tc.table_schema = 'public'
          AND cc.check_clause NOT LIKE '%IS NOT NULL%'
        ORDER BY tc.constraint_name`,

    indexes: `
        SELECT indexname, tablename, indexdef
        FROM pg_indexes
        WHERE schemaname = 'public'
        ORDER BY tablename, indexname`,

    triggers: `
        SELECT trigger_name, event_manipulation, event_object_table, action_statement
        FROM information_schema.triggers
        WHERE trigger_schema = 'public'
        ORDER BY event_object_table, trigger_name`,

    rowCounts: `
        SELECT relname AS table_name, n_live_tup AS row_count
        FROM pg_stat_user_tables
        WHERE schemaname = 'public'
        ORDER BY relname`,
};

// ────────────────────────────────────────────────
// Formatting helpers
// ────────────────────────────────────────────────
function colType(col) {
    if (col.data_type === "USER-DEFINED") return col.udt_name;
    if (col.data_type === "character varying")
        return col.character_maximum_length
            ? `varchar(${col.character_maximum_length})`
            : "varchar";
    if (col.data_type === "character")
        return `char(${col.character_maximum_length || 1})`;
    if (col.data_type === "numeric") {
        if (col.numeric_precision && col.numeric_scale)
            return `numeric(${col.numeric_precision},${col.numeric_scale})`;
        return "numeric";
    }
    if (col.data_type === "ARRAY") return col.udt_name.replace(/^_/, "") + "[]";
    return col.data_type;
}

function shortDefault(d) {
    if (!d) return "";
    return d.replace(/::[\w\s\[\]]+/g, "").replace(/^'(.*)'$/, "$1");
}

// ────────────────────────────────────────────────
// Main
// ────────────────────────────────────────────────
async function dumpSchema() {
    console.log("🔄 Connecting to database...");

    try {
        const dbName = (await db.one("SELECT current_database() AS name")).name;

        // Gather global data
        const [tables, enums, allIndexes, triggers, rowCounts] =
            await Promise.all([
                db.any(Q.tables),
                db.any(Q.enums),
                db.any(Q.indexes),
                db.any(Q.triggers),
                db.any(Q.rowCounts),
            ]);

        const rowMap = Object.fromEntries(
            rowCounts.map((r) => [r.table_name, r.row_count]),
        );
        const allForeignKeys = []; // accumulated for ER diagram

        console.log(
            `📊 Found ${tables.length} tables, ${enums.length} enum types, ${allIndexes.length} indexes`,
        );

        // ── Start Markdown ──
        let md = "";
        md += `# 📦 Sohojogi Database Schema\n\n`;
        md += `> Auto-generated on **${new Date().toLocaleString()}** from database \`${dbName}\`\n\n`;
        md += `---\n\n`;

        // ── Quick stats ──
        md += `## 📊 Quick Stats\n\n`;
        md += `| Metric | Count |\n|--------|------:|\n`;
        md += `| Tables | ${tables.length} |\n`;
        md += `| Enum Types | ${enums.length} |\n`;
        md += `| Indexes | ${allIndexes.length} |\n`;
        md += `| Triggers | ${triggers.length} |\n`;
        const totalRows = rowCounts.reduce(
            (s, r) => s + Number(r.row_count),
            0,
        );
        md += `| Total Rows (approx) | ${totalRows.toLocaleString()} |\n\n`;

        // ── Table of contents ──
        md += `## 📑 Table of Contents\n\n`;
        md += `| # | Table | Rows |\n|--:|-------|-----:|\n`;
        tables.forEach((t, i) => {
            md += `| ${i + 1} | [${t.table_name}](#${t.table_name}) | ${(rowMap[t.table_name] || 0).toLocaleString()} |\n`;
        });
        md += `\n---\n\n`;

        // ── Enum Types ──
        if (enums.length > 0) {
            md += `## 🏷️ Enum Types\n\n`;
            for (const e of enums) {
                md += `### \`${e.enum_name}\`\n\n`;
                md += `\`\`\`\n${e.enum_values.join(" | ")}\n\`\`\`\n\n`;
            }
            md += `---\n\n`;
        }

        // ── Per-table details ──
        md += `## 📋 Tables\n\n`;

        for (const table of tables) {
            const tn = table.table_name;
            console.log(`  📋 ${tn}`);

            const [columns, pk, fks, uniques, checks] = await Promise.all([
                db.any(Q.columns, [tn]),
                db.any(Q.primaryKey, [`public.${tn}`]),
                db.any(Q.foreignKeys, [tn]),
                db.any(Q.uniqueConstraints, [tn]),
                db.any(Q.checkConstraints, [tn]),
            ]);

            // Collect FKs for ER diagram
            for (const fk of fks) {
                allForeignKeys.push({
                    from: tn,
                    fromCol: fk.column_name,
                    to: fk.ref_table,
                    toCol: fk.ref_column,
                });
            }

            const pkSet = new Set(pk.map((p) => p.column_name));
            const fkMap = Object.fromEntries(
                fks.map((f) => [f.column_name, f]),
            );
            const tableIndexes = allIndexes.filter((i) => i.tablename === tn);

            md += `### ${tn}\n\n`;
            md += `> ${columns.length} columns · ~${(rowMap[tn] || 0).toLocaleString()} rows\n\n`;

            // Columns table
            md += `| Column | Type | Nullable | Default | Key | References |\n`;
            md += `|--------|------|:--------:|---------|:---:|------------|\n`;
            for (const col of columns) {
                const isPK = pkSet.has(col.column_name) ? "🔑 PK" : "";
                const isFK = fkMap[col.column_name];
                const keyBadge = isPK || (isFK ? "🔗 FK" : "");
                const ref = isFK
                    ? `→ \`${isFK.ref_table}.${isFK.ref_column}\``
                    : "";
                const nullable = col.is_nullable === "YES" ? "✅" : "❌";
                const def = shortDefault(col.column_default);
                md += `| \`${col.column_name}\` | \`${colType(col)}\` | ${nullable} | ${def ? `\`${def}\`` : ""} | ${keyBadge} | ${ref} |\n`;
            }
            md += `\n`;

            // Foreign keys detail
            if (fks.length > 0) {
                md += `**Foreign Keys:**\n\n`;
                for (const fk of fks) {
                    md += `- \`${fk.constraint_name}\`: \`${fk.column_name}\` → \`${fk.ref_table}(${fk.ref_column})\``;
                    if (fk.delete_rule && fk.delete_rule !== "NO ACTION")
                        md += ` ON DELETE ${fk.delete_rule}`;
                    if (fk.update_rule && fk.update_rule !== "NO ACTION")
                        md += ` ON UPDATE ${fk.update_rule}`;
                    md += `\n`;
                }
                md += `\n`;
            }

            // Unique constraints
            if (uniques.length > 0) {
                md += `**Unique Constraints:**\n\n`;
                for (const u of uniques) {
                    md += `- \`${u.constraint_name}\`: (${u.columns})\n`;
                }
                md += `\n`;
            }

            // Check constraints
            if (checks.length > 0) {
                md += `**Check Constraints:**\n\n`;
                for (const c of checks) {
                    md += `- \`${c.constraint_name}\`: \`${c.check_clause}\`\n`;
                }
                md += `\n`;
            }

            // Indexes for this table
            if (tableIndexes.length > 0) {
                md += `**Indexes:**\n\n`;
                for (const idx of tableIndexes) {
                    const isUnique = idx.indexdef.includes("UNIQUE")
                        ? " 🔒 UNIQUE"
                        : "";
                    md += `- \`${idx.indexname}\`${isUnique}: \`${idx.indexdef.split(" USING ").pop()}\`\n`;
                }
                md += `\n`;
            }

            md += `---\n\n`;
        }

        // ── Triggers ──
        if (triggers.length > 0) {
            md += `## ⚡ Triggers\n\n`;
            md += `| Trigger | Table | Event | Action |\n`;
            md += `|---------|-------|-------|--------|\n`;
            for (const tr of triggers) {
                const action =
                    tr.action_statement.length > 80
                        ? tr.action_statement.substring(0, 77) + "..."
                        : tr.action_statement;
                md += `| \`${tr.trigger_name}\` | \`${tr.event_object_table}\` | ${tr.event_manipulation} | \`${action}\` |\n`;
            }
            md += `\n---\n\n`;
        }

        // ── All Indexes (global summary) ──
        md += `## 📇 All Indexes\n\n`;
        md += `| Table | Index Name | Definition |\n`;
        md += `|-------|-----------|------------|\n`;
        for (const idx of allIndexes) {
            md += `| \`${idx.tablename}\` | \`${idx.indexname}\` | \`${idx.indexdef}\` |\n`;
        }
        md += `\n---\n\n`;

        // ── ER Diagram (Mermaid) ──
        md += `## 🔗 Entity Relationship Diagram\n\n`;
        md += `\`\`\`mermaid\nerDiagram\n`;

        for (const table of tables) {
            const tn = table.table_name;
            const cols = await db.any(Q.columns, [tn]);
            const pkCols = (await db.any(Q.primaryKey, [`public.${tn}`])).map(
                (p) => p.column_name,
            );
            const fkCols = allForeignKeys
                .filter((f) => f.from === tn)
                .map((f) => f.fromCol);

            md += `    ${tn} {\n`;
            for (const col of cols) {
                const t = colType(col).replace(/[() ,]/g, "_");
                let marker = "";
                if (pkCols.includes(col.column_name)) marker = "PK";
                else if (fkCols.includes(col.column_name)) marker = "FK";
                md += `        ${t} ${col.column_name}${marker ? ` ${marker}` : ""}\n`;
            }
            md += `    }\n`;
        }

        // Relationships
        const seen = new Set();
        for (const fk of allForeignKeys) {
            const key = `${fk.from}-${fk.to}-${fk.fromCol}`;
            if (seen.has(key)) continue;
            seen.add(key);
            md += `    ${fk.to} ||--o{ ${fk.from} : "${fk.fromCol}"\n`;
        }

        md += `\`\`\`\n\n`;
        md += `---\n\n`;
        md += `*Generated by \`npm run schema\` — scripts/dump-schema.js*\n`;

        // ── Write file ──
        const outputPath = path.join(__dirname, "..", "current-schema.md");
        fs.writeFileSync(outputPath, md, "utf8");

        console.log(`\n✅ Schema dumped to: current-schema.md`);
        console.log(
            `   📊 ${tables.length} tables · ${enums.length} enums · ${allIndexes.length} indexes · ${triggers.length} triggers`,
        );
        console.log(`   📝 ${(md.length / 1024).toFixed(1)} KB written`);
    } catch (error) {
        console.error("❌ Error:", error.message);
        console.error(error.stack);
    } finally {
        pgp.end();
    }
}

dumpSchema();
