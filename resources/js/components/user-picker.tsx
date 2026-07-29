import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export interface UserSummary {
    id: number;
    name: string;
    email: string;
    code: string | null;
    phone_number: string | null;
    pin: string | null;
}

export function UserPicker({ selected, onSelect }: { selected: UserSummary | null; onSelect: (user: UserSummary | null) => void }) {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<UserSummary[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (query.trim() === '') {
            setResults([]);
            return;
        }

        setLoading(true);
        const timeout = setTimeout(() => {
            fetch(route('users.search', { q: query }))
                .then((response) => response.json())
                .then((users: UserSummary[]) => setResults(users))
                .finally(() => setLoading(false));
        }, 300);

        return () => clearTimeout(timeout);
    }, [query]);

    if (selected) {
        return (
            <div className="flex items-center justify-between rounded-lg border px-3 py-2">
                <div>
                    <p className="text-sm font-medium">{selected.name}</p>
                    <p className="text-xs text-muted-foreground">
                        {[selected.code, selected.pin, selected.phone_number].filter(Boolean).join(' · ') || '—'}
                    </p>
                </div>
                <Button type="button" variant="ghost" size="sm" onClick={() => onSelect(null)}>
                    Change
                </Button>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-2">
            <Input placeholder="Search by name, PIN, code or phone..." value={query} onChange={(e) => setQuery(e.target.value)} autoFocus />
            {loading && <p className="text-xs text-muted-foreground">Searching...</p>}
            {!loading && results.length > 0 && (
                <div className="flex flex-col gap-1 rounded-lg border p-1">
                    {results.map((user) => (
                        <button
                            type="button"
                            key={user.id}
                            className="flex flex-col items-start rounded-md px-2 py-1.5 text-left hover:bg-accent"
                            onClick={() => onSelect(user)}
                        >
                            <span className="text-sm font-medium">{user.name}</span>
                            <span className="text-xs text-muted-foreground">
                                {[user.code, user.pin, user.phone_number].filter(Boolean).join(' · ') || user.email}
                            </span>
                        </button>
                    ))}
                </div>
            )}
            {!loading && query.trim() !== '' && results.length === 0 && (
                <p className="text-xs text-muted-foreground">No matching users.</p>
            )}
        </div>
    );
}
