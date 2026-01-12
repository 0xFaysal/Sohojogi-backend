/**
 * Database Schema Dump Script
 * Exports the complete database schema to a SQL file
 */

require("dotenv").config();
const pgp = require("pg-promise")();
const fs = require("fs");
const path = require("path");

const db = pgp(process.env.DATABASE_URL);

async function dumpSchema() {
    console.log("🔄 Connecting to database...");

    try {
        // Get all tables
        const tables = await db.any(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public' 
              AND table_type = 'BASE TABLE'
            ORDER BY table_name
        `);

        console.log(`📊 Found ${tables.length} tables`);

        let schemaSQL = `-- Sohojogi Database Schema\n`;
        schemaSQL += `-- Generated on: ${new Date().toISOString()}\n`;
        schemaSQL += `-- Database: sohojogi\n\n`;

        // Get ENUM types
        const enums = await db.any(`
            SELECT t.typname AS enum_name,
                   array_agg(e.enumlabel ORDER BY e.enumsortorder) AS enum_values
            FROM pg_type t
            JOIN pg_enum e ON t.oid = e.enumtypid
            JOIN pg_catalog.pg_namespace n ON n.oid = t.typnamespace
            WHERE n.nspname = 'public'
            GROUP BY t.typname
            ORDER BY t.typname
        `);

        if (enums.length > 0) {
            schemaSQL += `-- =====================\n`;
            schemaSQL += `-- ENUM TYPES\n`;
            schemaSQL += `-- =====================\n\n`;

            for (const e of enums) {
                const values = e.enum_values.map(v => `'${v}'`).join(", ");
                schemaSQL += `CREATE TYPE ${e.enum_name} AS ENUM (${values});\n`;
            }
            schemaSQL += `\n`;
        }

        schemaSQL += `-- =====================\n`;
        schemaSQL += `-- TABLES\n`;
        schemaSQL += `-- =====================\n\n`;

        // Get each table's structure
        for (const table of tables) {
            const tableName = table.table_name;
            console.log(`  📋 Processing: ${tableName}`);

            // Get columns
            const columns = await db.any(`
                SELECT 
                    column_name,
                    data_type,
                    udt_name,
                    character_maximum_length,
                    numeric_precision,
                    numeric_scale,
                    is_nullable,
                    column_default
                FROM information_schema.columns
                WHERE table_schema = 'public' AND table_name = $1
                ORDER BY ordinal_position
            `, [tableName]);

            // Get primary key
            const primaryKey = await db.any(`
                SELECT a.attname AS column_name
                FROM pg_index i
                JOIN pg_attribute a ON a.attrelid = i.indrelid AND a.attnum = ANY(i.indkey)
                WHERE i.indrelid = $1::regclass AND i.indisprimary
            `, [`public.${tableName}`]);

            // Get foreign keys
            const foreignKeys = await db.any(`
                SELECT
                    kcu.column_name,
                    ccu.table_name AS foreign_table_name,
                    ccu.column_name AS foreign_column_name,
                    tc.constraint_name
                FROM information_schema.table_constraints AS tc
                JOIN information_schema.key_column_usage AS kcu
                    ON tc.constraint_name = kcu.constraint_name
                    AND tc.table_schema = kcu.table_schema
                JOIN information_schema.constraint_column_usage AS ccu
                    ON ccu.constraint_name = tc.constraint_name
                    AND ccu.table_schema = tc.table_schema
                WHERE tc.constraint_type = 'FOREIGN KEY'
                    AND tc.table_name = $1
                    AND tc.table_schema = 'public'
            `, [tableName]);

            // Get unique constraints
            const uniqueConstraints = await db.any(`
                SELECT
                    tc.constraint_name,
                    string_agg(kcu.column_name, ', ' ORDER BY kcu.ordinal_position) AS columns
                FROM information_schema.table_constraints AS tc
                JOIN information_schema.key_column_usage AS kcu
                    ON tc.constraint_name = kcu.constraint_name
                    AND tc.table_schema = kcu.table_schema
                WHERE tc.constraint_type = 'UNIQUE'
                    AND tc.table_name = $1
                    AND tc.table_schema = 'public'
                GROUP BY tc.constraint_name
            `, [tableName]);

            // Build CREATE TABLE statement
            schemaSQL += `-- Table: ${tableName}\n`;
            schemaSQL += `CREATE TABLE ${tableName} (\n`;

            const columnDefs = columns.map(col => {
                let def = `    ${col.column_name} `;

                // Data type
                if (col.data_type === 'USER-DEFINED') {
                    def += col.udt_name;
                } else if (col.data_type === 'character varying') {
                    def += col.character_maximum_length 
                        ? `VARCHAR(${col.character_maximum_length})` 
                        : 'VARCHAR';
                } else if (col.data_type === 'character') {
                    def += `CHAR(${col.character_maximum_length || 1})`;
                } else if (col.data_type === 'numeric') {
                    if (col.numeric_precision && col.numeric_scale) {
                        def += `NUMERIC(${col.numeric_precision}, ${col.numeric_scale})`;
                    } else {
                        def += 'NUMERIC';
                    }
                } else if (col.data_type === 'ARRAY') {
                    def += col.udt_name.replace('_', '') + '[]';
                } else {
                    def += col.data_type.toUpperCase();
                }

                // Nullable
                if (col.is_nullable === 'NO') {
                    def += ' NOT NULL';
                }

                // Default
                if (col.column_default) {
                    def += ` DEFAULT ${col.column_default}`;
                }

                return def;
            });

            schemaSQL += columnDefs.join(',\n');

            // Add primary key
            if (primaryKey.length > 0) {
                const pkCols = primaryKey.map(pk => pk.column_name).join(', ');
                schemaSQL += `,\n    PRIMARY KEY (${pkCols})`;
            }

            // Add unique constraints
            for (const uc of uniqueConstraints) {
                schemaSQL += `,\n    CONSTRAINT ${uc.constraint_name} UNIQUE (${uc.columns})`;
            }

            // Add foreign keys
            for (const fk of foreignKeys) {
                schemaSQL += `,\n    CONSTRAINT ${fk.constraint_name} FOREIGN KEY (${fk.column_name}) REFERENCES ${fk.foreign_table_name}(${fk.foreign_column_name})`;
            }

            schemaSQL += `\n);\n\n`;
        }

        // Get indexes
        const indexes = await db.any(`
            SELECT
                indexname,
                tablename,
                indexdef
            FROM pg_indexes
            WHERE schemaname = 'public'
              AND indexname NOT LIKE '%_pkey'
              AND indexdef NOT LIKE '%UNIQUE%'
            ORDER BY tablename, indexname
        `);

        if (indexes.length > 0) {
            schemaSQL += `-- =====================\n`;
            schemaSQL += `-- INDEXES\n`;
            schemaSQL += `-- =====================\n\n`;

            for (const idx of indexes) {
                schemaSQL += `${idx.indexdef};\n`;
            }
            schemaSQL += `\n`;
        }

        // Save to file
        const outputPath = path.join(__dirname, '..', 'database_schema.sql');
        fs.writeFileSync(outputPath, schemaSQL, 'utf8');

        console.log(`\n✅ Schema dumped successfully to: database_schema.sql`);
        console.log(`📊 Total tables: ${tables.length}`);
        console.log(`🔢 Total ENUM types: ${enums.length}`);
        console.log(`📇 Total indexes: ${indexes.length}`);

        // Also create a simple text summary for diagram tools
        let summary = `SOHOJOGI DATABASE SCHEMA\n`;
        summary += `========================\n\n`;

        for (const table of tables) {
            const columns = await db.any(`
                SELECT column_name, data_type, udt_name, is_nullable, column_default
                FROM information_schema.columns
                WHERE table_schema = 'public' AND table_name = $1
                ORDER BY ordinal_position
            `, [table.table_name]);

            const foreignKeys = await db.any(`
                SELECT kcu.column_name, ccu.table_name AS references_table
                FROM information_schema.table_constraints AS tc
                JOIN information_schema.key_column_usage AS kcu ON tc.constraint_name = kcu.constraint_name
                JOIN information_schema.constraint_column_usage AS ccu ON ccu.constraint_name = tc.constraint_name
                WHERE tc.constraint_type = 'FOREIGN KEY' AND tc.table_name = $1
            `, [table.table_name]);

            summary += `[${table.table_name}]\n`;
            for (const col of columns) {
                const type = col.data_type === 'USER-DEFINED' ? col.udt_name : col.data_type;
                const nullable = col.is_nullable === 'YES' ? '?' : '';
                const fk = foreignKeys.find(f => f.column_name === col.column_name);
                const ref = fk ? ` -> ${fk.references_table}` : '';
                summary += `  ${col.column_name}: ${type}${nullable}${ref}\n`;
            }
            summary += `\n`;
        }

        const summaryPath = path.join(__dirname, '..', 'database_schema.txt');
        fs.writeFileSync(summaryPath, summary, 'utf8');
        console.log(`📝 Schema summary saved to: database_schema.txt`);

    } catch (error) {
        console.error("❌ Error:", error.message);
    } finally {
        pgp.end();
    }
}

dumpSchema();
