const FULL_RES = import.meta.env.PUBLIC_GFX_FULL_RES === 'true';

function gfx(file: string): string {
  const clean = file.replace(/^\/gfx\//, '').replace(/^\//, '');
  const root = FULL_RES ? '/gfx/full-res' : '/gfx';
  return `${root}/${clean}`;
}

export { gfx };
