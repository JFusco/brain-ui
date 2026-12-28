import { block } from "./controls.js";
export default { title: "Modules/Drawer" };
function panel(light) {
  const root = block("bui-drawer");
  if (light) root.dataset.buiTheme = "light";
  root.innerHTML =
    '<div class="bui-drawer-head">Activity</div><div class="bui-drawer-page"><button class="bui-drawer-row">Recent changes<span>3</span></button><button class="bui-drawer-row" disabled>Details<span>View</span></button></div>';
  return root;
}
export const Default = { render: () => panel(false) };
export const Light = { render: () => panel(true) };
