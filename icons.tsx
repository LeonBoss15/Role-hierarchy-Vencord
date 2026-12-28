/*
 * RoleHierarchy, a Vencord plugin
 * Copyright (c) 2026 LeonBoss15
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

export function HierarchyIcon() {
    return (
        <svg width={20} height={20} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path d="M4 3h8v5H4zM8 10h8v5H8zM12 17h8v5h-8zM5 9h2v3h1v1H5zM9 16h2v3h1v1H9z" />
        </svg>
    );
}

export function WarningIcon({ className }: { className?: string; }) {
    return (
        <svg className={className} width={16} height={16} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path d="M12 2.5 1 21.5h22L12 2.5Zm-1 7h2v6h-2v-6Zm0 7.5h2v2h-2v-2Z" />
        </svg>
    );
}

export function CheckIcon({ className }: { className?: string; }) {
    return (
        <svg className={className} width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} aria-hidden>
            <path d="m5 12.5 4.5 4.5L19 7.5" />
        </svg>
    );
}
