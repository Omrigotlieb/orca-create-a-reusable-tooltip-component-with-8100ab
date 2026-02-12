import { jsxs as I, jsx as M } from "react/jsx-runtime";
import { useState as S, useRef as f, useId as b, useCallback as t, useEffect as h } from "react";
const A = 3e3, E = 0, x = ({
  children: m,
  content: d,
  position: p = "top",
  delay: n = E,
  persist: i = !1
}) => {
  const [u, l] = S(!1), o = f(null), s = f(null), c = `tooltip-${b()}`, e = t(() => {
    o.current !== null && (clearTimeout(o.current), o.current = null), s.current !== null && (clearTimeout(s.current), s.current = null);
  }, []), a = t(() => {
    i || (s.current = setTimeout(() => {
      l(!1);
    }, A));
  }, [i]), r = t(() => {
    l(!0), a();
  }, [a]), T = t(() => {
    e(), n > 0 ? o.current = setTimeout(() => {
      r();
    }, n) : r();
  }, [e, n, r]), _ = t(() => {
    e(), l(!1);
  }, [e]);
  return h(() => () => {
    e();
  }, [e]), /* @__PURE__ */ I(
    "div",
    {
      className: "tooltip",
      onMouseEnter: T,
      onMouseLeave: _,
      ...u ? { "aria-describedby": c } : {},
      children: [
        m,
        u && /* @__PURE__ */ M(
          "div",
          {
            className: `tooltip__content tooltip__content--${p}`,
            role: "tooltip",
            id: c,
            children: d
          }
        )
      ]
    }
  );
};
export {
  x as Tooltip
};
