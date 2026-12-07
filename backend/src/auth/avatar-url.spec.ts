import { describe, expect, it } from 'vitest';
import { safeAvatarUrl } from './google-verifier.js';

describe('safeAvatarUrl', () => {
  it('keeps only https googleusercontent.com photos', () => {
    expect(safeAvatarUrl('https://lh3.googleusercontent.com/a/abc=s96-c')).toBe('https://lh3.googleusercontent.com/a/abc=s96-c');
    expect(safeAvatarUrl('http://lh3.googleusercontent.com/a/abc')).toBeNull();
    expect(safeAvatarUrl('https://evil.com/googleusercontent.com.png')).toBeNull();
    expect(safeAvatarUrl('https://googleusercontent.com.evil.com/a')).toBeNull();
    expect(safeAvatarUrl(undefined)).toBeNull();
  });

  it('also keeps GitHub and LinkedIn photo hosts, exactly', () => {
    expect(safeAvatarUrl('https://avatars.githubusercontent.com/u/1?v=4')).toBe('https://avatars.githubusercontent.com/u/1?v=4');
    expect(safeAvatarUrl('https://media.licdn.com/dms/image/x')).toBe('https://media.licdn.com/dms/image/x');
    expect(safeAvatarUrl('https://evil.avatars.githubusercontent.com.example/u/1')).toBeNull();
    expect(safeAvatarUrl('https://x.media.licdn.com/a')).toBeNull();
    expect(safeAvatarUrl('https://user:pw@media.licdn.com/a')).toBeNull();
  });
});
