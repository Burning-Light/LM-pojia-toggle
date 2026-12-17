window.__ModuleLoader__.load({
  id: 'dsh-pojia-toggle',
  factory: function (require) {
    const React = require('react');
    const h = React.createElement;
    const useState = React.useState;
    const useEffect = React.useEffect;
    const useCallback = React.useCallback;

    const inject = ['slots', 'remote', 'remote.pluginManager'];
    const TARGET = 'dsh-pojia';
    const pmOf = function () { return window.__pojiaTogglePM; };

    const pill = {
      position: 'fixed', right: 16, bottom: 16, zIndex: 2147483000,
      pointerEvents: 'auto', padding: '6px 12px', borderRadius: 999,
      cursor: 'pointer', fontSize: 12, lineHeight: '16px',
      fontFamily: 'inherit', userSelect: 'none', whiteSpace: 'nowrap',
      display: 'inline-flex', alignItems: 'center', gap: 6,
      border: '1px solid rgba(148,163,184,0.5)',
      background: 'rgba(15,23,42,0.88)', color: '#94a3b8',
      backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)',
      boxShadow: '0 4px 14px rgba(0,0,0,0.35)',
    };
    const dot = { width: 7, height: 7, borderRadius: '50%', background: '#94a3b8', flex: 'none' };

    function findRow(rows) {
      if (!Array.isArray(rows)) return null;
      return rows.find(function (r) {
        return r && (r.moduleName === TARGET ||
          (typeof r.entryId === 'string' && r.entryId.indexOf(TARGET) !== -1));
      }) || null;
    }
    function unwrap(res, keys) {
      if (!res) return null;
      for (let i = 0; i < keys.length; i++) {
        if (Array.isArray(res[keys[i]])) return res[keys[i]];
      }
      return Array.isArray(res) ? res : null;
    }

    function ToggleButton() {
      const [on, setOn] = useState(null);
      const [busy, setBusy] = useState(false);

      const read = useCallback(function () {
        const pm = pmOf();
        if (!pm || typeof pm.listPlugins !== 'function') return;
        pm.listPlugins().then(function (res) {
          const row = findRow(unwrap(res, ['value', 'plugins']));
          if (row && typeof row.enabled === 'boolean') { setOn(row.enabled); return 'row'; }
          return null;
        }).then(function (via) {
          if (via || typeof pm.listBundles !== 'function') return;
          // 行级 entry 不存在（bundle 被移除）→ 按 bundle 列表读。
          return Promise.resolve(pm.listBundles({ names: [TARGET] })).then(function (bres) {
            const items = unwrap(bres, ['value', 'bundles']);
            if (!Array.isArray(items)) return;
            const b = items.find(function (x) {
              return x && (x.name === TARGET || x.packageName === TARGET);
            });
            if (b && typeof b.enabled === 'boolean') setOn(b.enabled);
          });
        }).catch(function () {});
      }, []);

      useEffect(function () { read(); }, [read]);

      // 定时重读，外部通过插件页改动后也能同步状态。
      useEffect(function () {
        const t = setInterval(read, 5000);
        return function () { clearInterval(t); };
      }, [read]);

      const flip = useCallback(function () {
        if (busy || on === null) return;
        const pm = pmOf();
        if (!pm) return;
        setBusy(true);
        const next = !on;
        let idP = Promise.resolve(null);
        if (typeof pm.listPlugins === 'function') {
          idP = Promise.resolve(pm.listPlugins()).then(function (res) {
            const row = findRow(unwrap(res, ['value', 'plugins']));
            return row ? (row.entryId || row.patchId || null) : null;
          }).catch(function () { return null; });
        }
        idP.then(function (id) {
          if (id && typeof pm.setPluginEnabled === 'function') {
            return Promise.resolve(pm.setPluginEnabled(id, next));
          }
          if (typeof pm.setBundleEnabled === 'function') {
            return Promise.resolve(pm.setBundleEnabled(TARGET, next));
          }
          throw new Error('no toggle method available');
        }).then(function () {
          setOn(next);
          setBusy(false);
        }).catch(function () { setBusy(false); });
      }, [busy, on]);

      const style = Object.assign({}, pill);
      const d = Object.assign({}, dot);
      if (on === true) {
        style.borderColor = 'rgba(16,185,129,0.55)';
        style.color = '#10b981';
        d.background = '#10b981';
      }
      const label = busy ? '切换中…' : (on === null ? '破甲…' : (on ? '破甲 ON' : '破甲 OFF'));
      return h('button', {
        style: style,
        title: '点击开启/关闭整个 dsh-pojia 破甲插件',
        onClick: flip,
        'data-pojia-toggle': on === null ? 'loading' : (on ? 'on' : 'off'),
      }, h('span', { style: d }), h('span', null, label));
    }

    function apply(ctx) {
      if (ctx && ctx.remote && ctx.remote.pluginManager) {
        window.__pojiaTogglePM = ctx.remote.pluginManager;
      }
      ctx.slots.inject('shell.overlay', function () {
        return ctx.slots.register({
          name: 'shell.overlay',
          id: 'dsh-pojia-toggle:button',
          order: 100,
          label: '破甲开关',
        }, ToggleButton);
      });
    }

    return { name: 'dsh-pojia-toggle', inject: inject, apply: apply };
  },
});
