const xiControlsCss=`
.tools,.recap,.quota-detail{position:absolute;bottom:calc(100% + 10px);right:0;width:min(220px,calc(100vw - 28px));
 background:linear-gradient(150deg,#fff,#f5f1ff);color:#392f53;border:1px solid #c5b6ef;border-radius:17px;
 padding:11px 13px;box-shadow:0 5px 20px #16093829;pointer-events:auto;text-align:left;font-size:12px;
 -webkit-app-region:no-drag}
.left .tools,.left .recap,.left .quota-detail{right:auto;left:0}
.widgetrow{display:flex;align-items:center;justify-content:space-between;gap:6px}
.widgetrow h4{font-size:12px;margin:0;font-weight:650}
.widgetrow output{font-size:13px;color:#5e449d;font-weight:660;white-space:nowrap}
.recap .dismiss{color:#513f80;border-radius:8px;text-align:center;background:#e9e2fb}
.recap .dismiss:hover{background:#ded3f8}
.tools{
 --accent:#7052b4;--ink:#34264e;--quiet:#74668a;--line:#eae4f5;--tint:#f1ecfc;
 width:min(348px,calc(100vw - 28px));padding:0;color-scheme:light;
 color:var(--ink);border-radius:20px;border:1px solid #cdbdf0;
 background:linear-gradient(146deg,#f0ebff 0,#faf7ff 28%,#fff 54%);
 box-shadow:inset 0 1px 0 white,0 10px 32px #1b0b4236,0 2px 9px #24124812}
.dock:is([data-panel=size],[data-panel=history]) .tools{bottom:calc(100% + var(--settings-lift,10px));z-index:3}
.settings-beside .tools{right:252px}
.settings-beside.left .tools{left:252px;right:auto}
.dock .tools[data-resizing]{position:fixed!important;inset:var(--hold-top) auto auto var(--hold-left)!important;z-index:4;--panel-room:var(--hold-height)}
.settings-fields{height:min(506px,calc(var(--panel-room,510px) - 2px));display:flex;flex-direction:column;
 font:12.5px/1.45 "Segoe UI","Microsoft YaHei UI",sans-serif;font-variant-numeric:tabular-nums}
.settings-head{display:flex;align-items:center;padding:12px 15px 10px;gap:7px;flex:none}
.settings-head h3{font-size:15px;font-weight:700;letter-spacing:.1px;margin:0;white-space:nowrap}
.settings-avatar{position:relative;width:34px;height:34px;overflow:hidden;border:1px solid white;
 border-radius:50%;background:linear-gradient(#e7ddff,#fff);box-shadow:0 0 0 1px #d7c9f1;flex:none}
.settings-avatar img{position:absolute;left:-19%;top:1%;width:138%;height:138%;object-fit:contain;object-position:center top;filter:none}
.settings-version{border-radius:7px;padding:3px 6px;font-size:11px;line-height:1.4;
 font-weight:600;background:#e9e0fd;color:#604299;white-space:nowrap}
.settings-version:hover{color:white;background:var(--accent)}
.settings-restart{margin-left:auto;border-radius:9px;color:#5d4192;background:#e9e0fd;font-size:12px;font-weight:600;
 padding:5px 10px;white-space:nowrap}
.settings-preheat{margin-left:auto;border-radius:9px;color:#5d4192;background:#e9e0fd;font-size:12px;font-weight:600;
 padding:5px 9px;white-space:nowrap}
.settings-head .settings-preheat+.settings-restart,.settings-head .settings-restart+.settings-done{margin-left:0}
.settings-preheat:hover{color:#fff;background:var(--accent)}
.settings-restart:hover{color:#fff;background:var(--accent)}
@media(max-width:294px){.settings-head{padding-inline:8px;gap:3px}.settings-head h3{display:none}
 .settings-head :is(.settings-restart,.settings-preheat,.settings-done){padding-inline:4px;font-size:10.5px}
 .settings-head .settings-version{padding-inline:4px;font-size:10px}}
@media(max-width:294px){.stability-grid{grid-template-columns:1fr}.stability-note{max-width:104px}}
@media(max-width:258px){.settings-head:has(.settings-restart) h3,.settings-head:has(.settings-preheat) h3{display:none}}
.settings-done{margin-left:auto;padding:5px 12px;border-radius:10px;font-weight:600;font-size:12px;
 color:#fff;background:var(--accent);box-shadow:0 2px 4px #46298721;white-space:nowrap}
.settings-done:hover{background:#583b9e}
.settings-nav{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:3px;padding:3px;
 background:#ebe5f8;border-radius:12px;margin:0 14px 4px;flex:none}
.settings-nav button{position:relative;text-align:center;min-width:0;border-radius:9px;
 font-size:12px;font-weight:600;height:29px;color:#726185;white-space:nowrap}
.settings-nav button:not([aria-selected=true]):hover{background:#ffffff8c;color:var(--accent)}
.settings-nav button[aria-selected=true]{background:#fff;color:#613baa;box-shadow:0 1px 4px #37205f1a,0 0 0 1px #6749990d}
.settings-nav button[data-count]:after{content:"";position:absolute;top:4px;right:5px;width:6px;height:6px;
 border-radius:50%;background:#d6577b;box-shadow:0 0 0 1px #fff}
.settings-body{flex:1;min-height:0;display:flex;overflow:hidden;container:settings-body / size}
.settings-page{flex:1;min-height:0;min-width:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;
 padding:8px 17px 14px;scrollbar-width:thin;scrollbar-color:#cec1e8 transparent;scroll-padding:8px}
.settings-page[data-page=updates]:after{content:"点击版本号查看历史更新";display:block;font-size:11px;text-align:center;
 color:#746585;margin:17px 0 2px}
.settings-page h4,.settings-page .widgetrow h4{font-size:13px;font-weight:650;margin:0}
.settings-page :is(button,input,select,summary):focus-visible,.settings-head button:focus-visible,.settings-nav button:focus-visible{
 outline:2px solid #8d65da;outline-offset:1px}
.size-settings{display:grid;grid-template-columns:auto 1fr auto;column-gap:8px;align-items:center;padding:3px 0 7px;border-bottom:1px solid var(--line)}
.size-settings .widgetrow{display:contents}
.size-settings h4{grid-area:1/1}
.size-settings output{grid-area:1/3}
.size-settings .size-choices{grid-area:1/2;gap:3px}
.size-settings .choice{font-size:11px;padding:4px 1px;white-space:nowrap;border-radius:7px}
.size-settings input[type=range]{grid-area:2/1/3/4}
.size-settings output{min-width:55px;text-align:right;font-size:13px;font-weight:650;color:#6842ac}
.size-settings input[type=range]{display:block;appearance:none;margin:5px 0 0;width:100%;height:20px;
 background:none;cursor:ew-resize;accent-color:var(--accent)}
.size-settings input::-webkit-slider-runnable-track{height:5px;border-radius:6px;
 background:linear-gradient(90deg,#8764cb var(--progress),#e8e1f4 var(--progress))}
.size-settings input::-webkit-slider-thumb{appearance:none;width:15px;height:15px;margin-top:-5px;
 border:2px solid #fff;background:#7951bd;box-shadow:0 1px 5px #502e9877,0 0 0 1px #ae94df;border-radius:50%}
.size-choices{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}
.tools .choice,.tools .recent{padding:5px;color:#5b457f;border-radius:9px;font-size:12px;text-align:center;
 background:#f5f1fc;border:1px solid #ede7f8}
.tools .choice:hover,.tools .recent:hover{background:#ece4fd}
.tools .choice[aria-pressed=true]{color:#5a329e;background:#ece3ff;border-color:#b7a0e7;font-weight:650}
.tools .recent{width:100%;padding:8px;margin:4px 0 8px;color:var(--accent);font-weight:600}
.tools .recent:after{content:"  ›";margin-left:4px}
.warm-plan{margin:3px 0 12px;padding:11px 12px;min-width:0;border:1px solid #ddd2f1;
 border-radius:14px;background:linear-gradient(135deg,#f5f0ff,#fff 80%);color:var(--ink)}
.warm-plan-head,.warm-plan-footer,.warm-plan-title{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.warm-plan-head{justify-content:space-between}
.warm-plan-title:before{content:"";width:14px;height:14px;border:1.6px solid var(--accent);border-radius:50%;
 background:linear-gradient(var(--accent),var(--accent)) 50% 28%/1.4px 5px no-repeat,
 linear-gradient(34deg,transparent 35%,var(--accent) 36% 60%,transparent 61%) 84% 68%/5px 5px no-repeat}
.warm-plan-state{padding:2px 8px;border-radius:10px;background:#eee9f7;color:#726185;font-size:11px}
.warm-plan-state[data-on=true]{background:#e1f5eb;color:#22634c}
.warm-plan-times{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(115px,100%),1fr));gap:6px;margin:9px 0}
.warm-plan-slot{display:flex;min-width:0;align-items:center;padding:3px 4px 3px 7px;background:white;
 border:1px solid #dfd6f1;border-radius:9px;color:#4f3a77}
.warm-plan-slot:focus-within{border-color:#9472d3;box-shadow:0 0 0 2px #eae1ff}
.warm-plan-slot input{min-width:0;flex:1;width:100%;padding:0;border:0;background:none;color:inherit;font:600 13px/1.5 "Segoe UI",sans-serif;
 color-scheme:light;font-variant-numeric:tabular-nums}
.warm-plan-slot input::-webkit-calendar-picker-indicator{margin:0;padding:2px;cursor:pointer;opacity:.67}
.warm-plan-slot button{border-radius:6px;width:21px;height:23px;flex:none;font-size:17px;line-height:1;text-align:center;color:#77618e}
.warm-plan-slot button:hover{background:#fbe6ed;color:#a73256}
.warm-plan-add{padding:5px 2px;border:1px dashed #c7b5ea;min-height:31px;border-radius:9px;text-align:center;color:#67459f;font-weight:600}
.warm-plan-info,.warm-plan-hint,.warm-plan-note{font-size:11px;line-height:1.55;color:#6d5b83;overflow-wrap:anywhere}
.warm-plan-info{font-size:12px;color:#514065;font-weight:600;margin-top:6px}
.warm-plan-footer{margin-top:9px}
.warm-plan-footer button{padding:6px 12px;background:var(--tint);border-radius:9px;font-weight:600;color:#5b3d92}
.warm-plan-footer button:hover,.warm-plan-add:hover{background:#e4d7fb}
.warm-plan-footer .warm-plan-apply{background:var(--accent);color:white}
.warm-plan-footer .warm-plan-apply:hover{background:#5e3e9f}
.warm-plan-note:not(:empty){margin-top:6px;color:#346856}
.warm-plan-note[data-error=true]{color:#a83b50}
.warm-board{margin:9px 0 11px;border-radius:12px;background:#ffffffed;border:1px solid #e4dbf5;padding:8px 9px;color:#473960;min-width:0}
.warm-board [hidden]{display:none!important}
.warm-board-top,.warm-board-nav,.warm-board-foot,.warm-entry-head{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.warm-board-top,.warm-board-foot{justify-content:space-between}
.warm-board-nav{border-radius:9px;background:#f2ecfc;padding:3px;gap:1px}
.warm-board button{border-radius:7px;font-size:11.5px;font-weight:600;padding:5px 7px;color:#71519d;text-align:center;white-space:nowrap}
.warm-board button:hover:not(:disabled){color:#553591;background:#eee6ff}
.warm-board button:disabled{opacity:.58;cursor:default}
.warm-board-nav button[aria-pressed=true]{background:white;box-shadow:0 1px 3px #39235724;color:#6438a2}
.warm-board-top .warm-check{padding-inline:3px}
.warm-board .warm-all{background:var(--accent);color:#fff;padding-inline:11px}
.warm-board .warm-all:hover:not(:disabled){background:#583b9e;color:white}
.warm-account{display:grid;grid-template-columns:21px minmax(0,1fr) auto;gap:7px;align-items:center;border-bottom:1px solid #f1edf7;padding:6px 0}
.warm-number{height:21px;line-height:21px;font-size:11px;border-radius:7px;color:#734fb0;background:#f2ecff;text-align:center;font-weight:700}
.warm-account strong,.warm-result{font-size:12px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.45}
.warm-result,.warm-board-foot,.warm-board-info,.warm-entry-body{font-size:11px;color:#736487}
.warm-result[data-tone=ok],.warm-entry-head b[data-tone=ok]{color:#25745b}
.warm-result[data-tone=warn],.warm-entry-head b[data-tone=warn],.warm-board-info[data-error=true]{color:#a24456}
.warm-board .warm-one{background:#f4effd;min-width:45px}
.warm-board-foot{padding-top:7px}
.warm-board-info:not(:empty){padding-top:6px;line-height:1.5;overflow-wrap:anywhere;user-select:text}
.warm-entry{padding:7px 1px;border-top:1px solid #eee8f7;font-size:11.5px}
.warm-entry summary{cursor:pointer;list-style:none}
.warm-entry-head{justify-content:space-between}
.warm-entry-head:after{content:"›";font-size:15px;color:#8466b0;line-height:1}
.warm-entry[open] .warm-entry-head:after{transform:rotate(90deg)}
.warm-entry-body{padding:3px 0 0;line-height:1.6;overflow-wrap:anywhere}
.warm-board .warm-export,.warm-board .warm-more{background:#f3edfe}
.warm-board .warm-more{width:100%;margin-top:5px}
.warm-board-nav{max-width:100%}
.warm-board-nav button{padding:5px 6px}
.warm-board .warm-account .warm-number[data-color],.warm-edit-row .warm-number[data-color]{background:var(--mark);color:white}
.warm-edit-row{border-bottom:1px solid #eee8f7;padding:5px 0}
.warm-edit-line{display:grid;grid-template-columns:21px minmax(0,1fr) 25px 25px;gap:5px;align-items:center}
.warm-edit-line input{width:100%;min-width:0;font:inherit;font-size:12px;color:#493966;border:1px solid #ded2ef;background:#fff;
 border-radius:7px;outline-offset:1px;padding:4px 6px;user-select:text}
.warm-edit-line input:focus{outline:2px solid #b89ae8}
.warm-edit-line button,.warm-edit-reset{background:#f2edfb}
.warm-edit-line button:disabled{opacity:.35}
.warm-colors{display:flex;align-items:center;gap:4px;margin:4px 0 0 26px;flex-wrap:wrap}
.warm-colors .warm-swatch{width:22px;height:21px;border-radius:6px;display:grid;place-items:center;padding:0}
.warm-swatch:before{content:"";width:13px;height:13px;display:block;background:var(--swatch);border-radius:50%}
.warm-swatch[aria-pressed=true]{box-shadow:0 0 0 1px var(--swatch);background:#f4effc}
.warm-swatch:first-child:before{background:linear-gradient(135deg,#8c6ace 50%,#3ea787 50%)}
.warm-board .warm-edit-save{color:white;background:var(--accent);padding-inline:11px}
.warm-board .warm-edit-save:hover:not(:disabled){background:#583b9e;color:white}
.warm-board .warm-period[aria-pressed=true]{color:#5c349d;background:#eee6ff}
.warm-stats-cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin:6px 0}
.warm-stats-cards>div{padding:7px 3px;text-align:center;background:#f5f1fc;border-radius:9px;color:#74608f;font-size:11px;
 overflow-wrap:anywhere}
.warm-stats-cards b{display:block;color:#483068;font-weight:700;font-size:14px;margin-top:2px}
.warm-stats-table{font-size:11px;display:grid;grid-template-columns:minmax(0,1fr) auto auto auto;gap:7px 9px;
 text-align:right;align-items:center;margin:9px 0}
.warm-stats-table>span:nth-child(4n+1){text-align:left;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.warm-stats-table>span:nth-child(-n+4){color:#79698f}
.warm-stat-name:before{content:"";display:inline-block;border-radius:50%;width:6px;height:6px;margin-right:4px;background:var(--mark,#9472d3)}
.warm-stats-note,.warm-edit-help,.warm-wait{font-size:11px;color:#74658a;line-height:1.55;margin:6px 0 0;overflow-wrap:anywhere}
.warm-wait{background:#fff5de;color:#885315;padding:6px 8px;border-radius:8px}
@container settings-body (max-width:275px){
 .warm-stats-table{gap:6px 4px;font-size:10.5px}.warm-stats-cards b{font-size:12px}
 .warm-colors{margin-left:0}.warm-board-nav{width:100%;justify-content:space-around}}
.warm-mode{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:12px;line-height:1.45;
 border-top:1px solid #ded3f3;padding:9px 1px 3px;color:#56416e;text-align:left}
.warm-mode button{flex:none;font-weight:600;padding:5px 10px;background:#ece4fb;color:#644590;border-radius:9px}
.warm-mode button[aria-pressed=true]{color:white;background:var(--accent)}
.warm-mode span{display:block;color:#75648b;font-size:11px;margin-top:2px}
@container settings-body (max-width:315px){.warm-board{padding:7px}.warm-account{gap:4px}.warm-board button{font-size:11px;padding:5px}
.warm-board-nav{gap:0}.warm-plan{padding-inline:8px}}
@container settings-body (max-width:245px){.warm-plan{padding:9px}.warm-plan-footer button{padding-inline:8px}}
.update-heading{margin:4px 0 12px}
.update-heading h4{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.update-heading small{color:#75648d;font-weight:400;font-size:11px}
.stability-card{margin:4px 0 10px;padding:9px 10px;border:1px solid #d9cef0;border-radius:12px;
 background:linear-gradient(145deg,#f4efff,#fff 72%);box-shadow:inset 0 1px #ffffffaa}
.stability-head{display:flex;align-items:center;justify-content:space-between;gap:7px;margin-bottom:5px}
.stability-head h4{font-size:13px;font-weight:700;margin:0;color:#49356b}
.stability-time{font-size:10.5px;color:#76688d;white-space:nowrap}
.stability-grid{display:grid;grid-template-columns:1fr 1fr;gap:4px 8px}
.stability-row{display:flex;align-items:center;gap:5px;min-width:0;color:#5c4e74}
.stability-row b{font-weight:650;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.stability-row small{margin-left:auto;color:#716486;white-space:nowrap}
.stability-dot{width:7px;height:7px;border-radius:50%;background:#51a477;box-shadow:0 0 0 2px #d9f1e3;flex:none}
.stability-row[data-state=warn] .stability-dot{background:#c58a2c;box-shadow:0 0 0 2px #f8e8c8}
.stability-row[data-state=bad] .stability-dot{background:#c44b61;box-shadow:0 0 0 2px #f5d8df}
.stability-row[data-state=idle] .stability-dot{background:#a095b5;box-shadow:0 0 0 2px #ece8f1}
.stability-compat{font-size:11px;color:#685383;line-height:1.5;margin:6px 0 0}
.stability-compat[data-warn]{color:#944716}
.stability-actions{display:flex;align-items:center;flex-wrap:wrap;gap:5px;margin-top:7px}
.stability-actions button{padding:4px 8px;border-radius:8px;color:#604294;background:#ebe3fc;font-size:11.5px;font-weight:600}
.stability-actions button:hover{color:#fff;background:#7052b4}
.stability-actions button:disabled{opacity:.6;cursor:wait}
.stability-note{margin-left:auto;color:#75678c;font-size:10.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.stability-history{margin-top:6px;border-top:1px solid #e5def3;padding-top:5px;color:#6e6082;font-size:10.5px}
.stability-history summary{cursor:pointer;color:#604294;font-weight:650;outline:none}
.stability-history-list{display:grid;gap:3px;margin-top:5px;max-height:92px;overflow:auto}
.stability-history-row{padding:3px 5px;border-radius:6px;background:#f4f0fb;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tools .check-all,.tools .package-action{font-size:12px;line-height:17px;font-weight:600;
 color:#674799;background:#efe9ff;border-radius:8px;padding:5px 10px;flex:none}
.tools .check-all:hover,.tools .package-action:hover{background:#dbd0f6}
.tools .check-all,.package-row[data-state=available] .package-action{color:white;background:#7151b1}
.tools .check-all:hover,.package-row[data-state=available] .package-action:hover{background:#593997}
.tools button:disabled{opacity:.65;cursor:default}
.package-row{display:flex;gap:6px;align-items:center;justify-content:space-between;margin-top:6px;min-height:27px}
.package-message{font-size:12px;color:#736589;line-height:1.45;overflow-wrap:anywhere}
.package-row[data-state=error] .package-message{color:#9d452e}
.package-row[data-state=current] .package-message,.package-row[data-state=installed] .package-message{color:#26725f}
.package-row[data-state=available] .package-message{color:#593893;font-weight:600}
.package-notes{margin-top:5px;color:#62537f;font-size:11px;line-height:1.5}
.package-notes summary{cursor:pointer}
.package-notes div{white-space:pre-wrap;overflow-wrap:anywhere;margin-top:4px;padding:6px 8px;background:#eee8fb;border-radius:8px}
.tools,.recap,.quota-detail{max-height:var(--panel-room,calc(100vh - 32px));overflow:auto;overscroll-behavior:contain;scrollbar-width:thin}
.tools .version-link{display:flex;width:100%;align-items:center;justify-content:space-between;gap:6px;margin-top:12px;
 padding:12px 0 0;border-top:1px solid #e3dcf3;font-size:13px;font-weight:600;color:#463464}
.tools .version-link b{background:#efe9ff;color:#593a96;border-radius:9px;padding:4px 9px;font-size:12px;font-weight:650}
.tools .version-link b:after{content:" ›";font-weight:750}
.tools .version-link:hover b,.tools .version-link:focus-visible b{background:#7050af;color:#fff}
.dock .restart-quick{position:absolute;right:-5px;top:27px;z-index:2;min-width:34px;height:25px;
 border-radius:9px;box-shadow:0 1px 5px #170e3844,inset 0 1px #ffffff30;
 color:#fff;background:#5d4b83;font:600 11.5px/1 "Microsoft YaHei UI",sans-serif;text-align:center;
 opacity:0;pointer-events:none;touch-action:manipulation}
.dock.left .restart-quick{left:-5px;right:auto}
.dock .restart-quick:is(:hover,:focus-visible){background:#7950be}
.dock .preheat-quick{position:absolute;right:-5px;top:57px;z-index:2;min-width:34px;height:25px;
 border-radius:9px;box-shadow:0 1px 5px #170e3844,inset 0 1px #ffffff30;
 color:#fff;background:#5d4b83;font:600 11.5px/1 "Microsoft YaHei UI",sans-serif;text-align:center;
 opacity:0;pointer-events:none;touch-action:manipulation}
.dock.left .preheat-quick{left:-5px;right:auto}
.dock:is(:hover,:focus-within,[data-rail-open])>:is(.restart-quick,.preheat-quick,.shortcuts:not([data-muted])){
 visibility:visible;opacity:1;pointer-events:auto;transition:none}
.dock .preheat-quick:is(:hover,:focus-visible){background:#7950be}
.restart-dialog{position:fixed;inset:0;margin:auto;pointer-events:auto;color-scheme:light;
 width:min(338px,calc(100vw - 24px));max-height:calc(100vh - 20px);overflow:auto;overscroll-behavior:contain;
 border-radius:18px;border:1px solid #d1bff4;box-shadow:0 14px 48px #16072f4d;
 background:linear-gradient(147deg,#f1ebff,#fff 68%);color:#392854;padding:18px;
 font:13px/1.6 "Segoe UI","Microsoft YaHei UI",sans-serif;-webkit-app-region:no-drag}
.restart-dialog::backdrop{background:#120c204d}
.restart-dialog h3{font:700 16px/1.4 "Segoe UI","Microsoft YaHei UI",sans-serif;margin:0}
.restart-dialog p{color:#635779;margin:8px 0 16px;overflow-wrap:anywhere}
.restart-dialog footer{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}
.restart-dialog button{padding:6px 15px;text-align:center;font-weight:600;border-radius:10px;color:#5c4190;background:#eee7fa}
.restart-dialog button:hover{background:#e1d5fa}
.restart-dialog .restart-confirm{background:#7152b1;color:white}
.restart-dialog .restart-confirm:hover{background:#5e3c9f}
.restart-dialog button:disabled{opacity:.58;cursor:wait}
.tools.reading{width:min(336px,calc(100vw - 28px));padding:0;overflow:hidden;background:#fbfaff}
.dock[data-panel=history] .tools.reading{width:min(348px,calc(100vw - 28px))}
.release-log{display:flex;flex-direction:column;max-height:min(384px,calc(var(--panel-room,390px) - 2px))}
.dock[data-panel=history] .release-log{max-height:none;height:min(506px,calc(var(--panel-room,510px) - 2px))}
.release-nav{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:10px 12px;
 border-bottom:1px solid #e5dff4;background:#f3effe}
.release-nav h4{margin:0;font-size:13px}
.release-nav button{color:#5f4494;font-size:11px;border-radius:7px;padding:3px 4px;justify-self:start}
.release-nav button:last-child{justify-self:end;font:17px/1 "Segoe UI",sans-serif;padding:2px 6px}
.release-nav button:hover{background:#e5dbfa}
.release-list{overflow:auto;scrollbar-width:thin;scrollbar-color:#c6b9e2 transparent;overscroll-behavior:contain;
 padding:0 13px 6px;min-height:0;user-select:text;line-height:1.55}
.release-list details{border-bottom:1px solid #e8e3f4}
.release-list details:last-child{border-bottom:none}
.release-list summary{display:flex;align-items:center;gap:8px;padding:10px 1px;cursor:pointer;list-style:none;user-select:none}
.release-list summary::-webkit-details-marker{display:none}
.release-list summary:focus-visible{outline:2px solid #ac95df;outline-offset:-2px;border-radius:6px}
.release-list summary:after{content:"";width:6px;height:6px;flex:none;border:solid #8674ac;border-width:0 1.5px 1.5px 0;
 margin:0 6px 0 1px;transform:rotate(-45deg)}
.release-list details[open] summary:after{transform:rotate(45deg)}
.release-list summary:hover,.release-list details[open] summary{color:#6743a7}
.release-list .entry-body{flex:1;min-width:0;overflow-wrap:anywhere}
.release-list .release-title{display:block;font-size:12.5px;font-weight:650}
.release-list .entry-meta{display:flex;align-items:center;flex-wrap:wrap;gap:5px;margin-bottom:2px;font-size:11px;color:#786d91}
.release-list .entry-meta b{color:#644594;font-size:12px}
.release-list .entry-meta em{font-style:normal;font-size:10px;background:#7353b6;color:#fff;border-radius:6px;padding:0 5px}
.release-list ul{margin:0 0 12px;padding-left:17px;color:#53496b;overflow-wrap:anywhere}
.release-list li+li{margin-top:5px}
.release-list li::marker{color:#9e85db}
.whats-new{display:flex;flex-direction:column;max-height:min(352px,calc(var(--panel-room,358px) - 2px))}
.whats-new .release-nav{grid-template-columns:1fr auto;gap:8px;background:linear-gradient(105deg,#eee7ff,#fbf9ff)}
.whats-new .release-nav h4{color:#513584}
.whats-new .release-list{padding:11px 15px 4px;flex:1 1 auto}
.whats-new .release-list h4{margin:0 0 6px;font-size:13px;line-height:1.4;overflow-wrap:anywhere}
.whats-new .release-list ul{margin:0 0 6px}
.whats-new .module-notes+.module-notes{border-top:1px solid #e4ddf6;margin-top:9px;padding-top:9px}
.module-tag{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:5px;color:#624299;font-size:12px}
.module-tag strong{font-size:12px}
.module-tag span{background:#ece6fc;border-radius:9px;padding:1px 7px;font-weight:650;font-size:11px}
.module-tag button{margin-left:auto;font-size:11px;padding:3px;color:#6845ac}
.module-tag button:hover{text-decoration:underline}
.whats-new footer{display:flex;align-items:center;justify-content:flex-end;gap:6px;padding:8px 13px 10px;
 border-top:1px solid #eae4f9;font-size:11.5px;color:#614596}
.whats-new footer button{padding:5px 8px;border-radius:9px}
.whats-new footer button:hover{background:#eee8fc}
.whats-new footer .accept{background:#7253b4;color:white;padding:6px 14px;font-weight:600}
.whats-new footer .accept:hover{background:#5f409e}
.available-updates .module-tag .update-one{padding:3px 8px;background:#ebe3fc;border-radius:7px;font-weight:600}
.available-updates .module-tag .update-one:hover{background:#dfd2f9;text-decoration:none}
.available-updates .release-copy{white-space:pre-wrap;overflow-wrap:anywhere;font-size:11.5px;color:#53496b;line-height:1.55}
.available-updates .release-list{padding-bottom:12px}
.available-updates footer .defer{margin-right:auto}
.recap .number{color:#5a3997;font-weight:750;font-size:17px;font-variant-numeric:tabular-nums;margin:4px 0}
.recap .number small{font-size:11px;font-weight:500}
.recap .quota-caption{font-size:10.5px;color:#705b90;margin:6px 0 4px;padding-top:5px;border-top:1px solid #e5dff4}
.recap .widgetrow b{font-size:11.5px;line-height:1.6;color:#594189}
.recap .note{color:#876330;font-size:10.5px;line-height:1.4;margin-top:4px}
.recap .dismiss{padding:0;font-size:14px;width:20px;height:20px}
.dock[data-panel] .size{opacity:1;pointer-events:auto}
.dock[data-panel] .preview{opacity:0;pointer-events:none}
`;
// The gear and the startup card share the same checked versions and install state.
function xiUpdatePose(items){
  const active=items.filter(Boolean);
  if(active.some(row=>row.state==='downloading'&&/重试|自动续传/.test(row.message)))return 'retry';
  if(active.some(row=>['downloading','preparing','installing'].includes(row.state)))return 'transfer';
  if(active.some(row=>['checking','verifying'].includes(row.state)))return 'check';
  if(active.some(row=>row.state==='error'&&/连接|超时|网络|中断/.test(row.message)))return 'lost';
  if(active.some(row=>row.state==='error'))return 'failed';
  if(active.some(row=>row.state==='installed'))return 'success';
  return active.some(row=>row.state==='available')?'ready':'';
}
function xiStability(ctx,fields,btn){
  const card=el('section','stability-card','',fields);
  card.setAttribute('aria-label','插件状态中心');
  fields.insertBefore(card,fields.firstChild);
  const head=el('div','stability-head','',card);
  el('h4','','运行状态',head);
  const time=el('span','stability-time','',head);
  const grid=el('div','stability-grid','',card);
  const entries=['直启版','小白龙','用量统计','小白龙组件','输入框用量条','新对话统计'].map(label=>{
    const row=el('div','stability-row','',grid);row.dataset.state='idle';
    el('i','stability-dot','',row).setAttribute('aria-hidden','true');
    el('b','',label,row);const detail=el('small','','检查中…',row);return {row,detail};
  });
  const compatibility=el('div','stability-compat','',card);
  const actions=el('div','stability-actions','',card);
  const inspect=btn(actions,'','立即自检',()=>inspectNow());inspect.title='只检查当前页面，不重复挂载正常组件';
  const fix=btn(actions,'','修复组件',()=>repair(false));fix.title='自动重新挂载缺失组件，不重启 Codex';
  const exportButton=btn(actions,'','导出诊断',()=>exportReport());exportButton.title='导出不含聊天正文和凭据的本地诊断报告';
  const note=el('span','stability-note','',actions);note.setAttribute('role','status');
  const historyBox=el('details','stability-history','',card);
  const historySummary=el('summary','','恢复记录（0）',historyBox);
  const historyList=el('div','stability-history-list','',historyBox);
  let disposed=false,busy=false,lastRepair=0,timer=null,hostNoteTimer=null;
  let host=ctx.hostStability?.()||{state:'ok',at:0,repairs:0,reason:'',duration:0,missing:[],duplicates:[],history:[]};
  let messageUntil=0;
  function message(text){note.textContent=text;messageUntil=Date.now()+3500}
  function merge(rows){
    const all=new Map();
    for(const row of [...(host.history||[]),...rows])all.set([row.at,row.reason,row.repairs].join('/'),row);
    return [...all.values()].sort((a,b)=>a.at-b.at).slice(-10);
  }
  function renderHistory(){
    const rows=Array.isArray(host.history)?host.history.slice(-10):[];
    historySummary.textContent='恢复记录（'+rows.length+'）';
    historyList.replaceChildren();
    for(const row of rows.slice().reverse()){
      const state=row.state==='recovered'?'已恢复':row.state==='degraded'?'仍缺失':'已检查';
      const reason=row.reason==='duplicate'?'重复组件':row.reason==='missing'?'组件缺失':'手动自检';
      const at=Number.isFinite(row.at)?new Date(row.at).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',second:'2-digit'}):'—';
      el('div','stability-history-row',at+' · '+state+' · '+reason+' · '+(row.duration||0)+' ms',historyList);
    }
  }
  const off=ctx.on?.('host/stability',state=>{
    if(disposed||!state)return;
    host={...state,history:merge(state.history||[])};
    messageUntil=0;
    ctx.backend?.call?.('stabilityEvent',{event:state},{timeout:3000}).catch?.(()=>{});
    if(!card.closest('[hidden]'))draw();
    clearTimeout(hostNoteTimer);
    hostNoteTimer=ctx.setTimeout?.(()=>{if(!disposed){host={...host,state:'ok'};if(!card.closest('[hidden]'))draw()}},4200);
  });
  Promise.resolve(ctx.backend?.call?.('stabilityHistory',{})).then(rows=>{
    if(disposed||!Array.isArray(rows)||!rows.length)return;
    host={...host,history:merge(rows)};
    if(!card.closest('[hidden]'))draw();
  }).catch(()=>{});
  const service=name=>{try{return ctx.get?.(name)}catch{return null}};
  const current=()=>{
    const page=ctx.hostInspect?.();
    const home=page?.home??((ctx.currentComposer?.()||document.querySelector('[data-codex-composer-root]'))?.dataset?.composerPlacement==='home');
    const dragon=service('xiningDragonStabilityV1')?.status?.()||{};
    const usage=service('xiningUsageStabilityV1')?.status?.()||{};
    return {home,dragon,usage,page,enabled:!!ctx.pluginVersions?.usage||!!service('xiningUsageStabilityV1')};
  };
  const status=(value,expected=true)=>value?{state:'ok',text:'正常'}:expected?{state:'bad',text:'缺失'}:{state:'idle',text:'待进入'};
  function draw(){
    if(disposed)return {needs:false};
    const s=current(),bar=status(s.usage.bar,s.enabled),dashboard=status(s.usage.home,s.enabled&&s.home);
    const values=[
      {state:'ok',text:'v'+(ctx.hostVersion||'—')},
      {state:'ok',text:'v'+(ctx.manifest?.version||'—')},
      {state:ctx.pluginVersions?.usage?'ok':'idle',text:ctx.pluginVersions?.usage?'v'+ctx.pluginVersions.usage:'未启用'},
      status(s.dragon.visible),bar,dashboard
    ];
    values.forEach((value,i)=>{entries[i].row.dataset.state=value.state;entries[i].detail.textContent=value.text});
    const faults=(s.page?.missing?.length||0)+(s.page?.duplicates?.length||0);
    const needs=s.page?.composer!==false&&(!s.dragon.visible||s.enabled&&(!s.usage.bar||s.home&&!s.usage.home)||faults>0);
    compatibility.hidden=typeof s.page?.composer!=='boolean';
    compatibility.textContent=!s.page?.composer?'页面适配 · 等待输入框':needs?'页面适配 · 组件异常':
      '页面适配 · '+(s.home?'新对话':'当前对话')+'正常';
    compatibility.toggleAttribute('data-warn',needs);
    const at=Math.max(s.dragon.at||0,s.usage.at||0,host.at||0);
    time.textContent=at?'最近 '+new Date(at).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',second:'2-digit'}):'尚未加载';
    inspect.disabled=busy;inspect.textContent=busy?'检查中…':'立即自检';
    fix.disabled=busy;fix.textContent=busy?'修复中…':'修复组件';
    renderHistory();
    if(messageUntil>Date.now()&&!needs)return {needs,s};
    if(!busy&&!needs&&host.state==='recovered')note.textContent='宿主已恢复组件 · '+host.repairs+' 次';
    else if(!busy&&!needs&&host.state==='degraded')note.textContent='宿主仍有组件缺失';
    else if(!busy&&!needs)note.textContent='全部组件正常';
    else if(!busy&&needs)note.textContent='检测到组件缺失';
    return {needs,s};
  }
  async function repair(auto){
    if(disposed||busy)return;
    busy=true;lastRepair=Date.now();draw();
    try{
      if(typeof ctx.hostRepair==='function')await ctx.hostRepair();
      if(disposed)return;
      const s=current(),tasks=[];
      if(!s.dragon.visible)tasks.push(service('xiningDragonStabilityV1')?.repair?.());
      if(s.enabled&&(!s.usage.bar||s.home&&!s.usage.home))tasks.push(service('xiningUsageStabilityV1')?.repair?.());
      await Promise.allSettled(tasks);
      if(!auto&&!disposed)message(draw().needs?'正在等待组件恢复':'组件正常');
    }catch{if(!disposed)message('暂时无法修复')}
    finally{busy=false;if(!disposed)draw()}
  }
  async function inspectNow(){
    if(disposed||busy)return;
    try{
      const {needs,s}=draw();
      message(s.page?.composer===false?'等待输入框':needs?'检测到异常':'自检通过');
    }catch{message('自检失败')}
  }
  function report(){
    const s=current(),at=new Date().toISOString();
    return {at,hostVersion:ctx.hostVersion||'',dragonVersion:ctx.manifest?.version||'',usageVersion:ctx.pluginVersions?.usage||'',
      home:s.home,dragon:s.dragon,usage:s.usage,host,composer:s.page?.composer,
      visibleComponents:{dragon:!!s.dragon.visible,bar:!!s.usage.bar,home:!!s.usage.home}};
  }
  async function exportReport(){
    if(disposed||busy||!ctx.backend?.call)return;
    exportButton.disabled=true;note.textContent='正在导出…';
    try{
      const result=await ctx.backend.call('diagnosticExport',{report:report()},{timeout:5000});
      message(result?.state==='ready'?'诊断已导出':'导出失败');
    }catch{message('导出失败')}
    finally{if(!disposed)exportButton.disabled=false}
  }
  const reconcile=()=>{
    if(disposed||document.hidden||card.closest('[hidden]'))return;
    if(draw().needs&&!busy&&Date.now()-lastRepair>2500)repair(true);
  };
  timer=setInterval(reconcile,2000);
  return {refresh:draw,dispose(){disposed=true;if(typeof off==='function')off();clearInterval(timer);clearTimeout(hostNoteTimer);card.remove()}};
}
function xiOnline(ctx,fields,links,btn,visible,animate=()=>{},notify=()=>{}){
  const keys=['dragon','usage'],rows={},data={},names={dragon:'小白龙桌宠',usage:'用量统计'};
  const phases={checking:'正在检查…',preparing:'正在确认版本…',downloading:'正在下载安装包…',
    verifying:'正在校验文件…',installing:'正在安装并重载…'};
  let timer,epoch=0,disposed=false,observing=false,tracking=[];
  const head=el('div','widgetrow update-heading','',fields);
  fields.insertBefore(head,links.dragon);
  const title=el('h4','','插件更新',head);
  el('small','','GitHub · 免登录',title);
  const all=btn(head,'check-all','检查更新',()=>start(keys,'check'));
  all.title='直接检查 GitHub 正式版，无需登录或使用 REST API。30 秒内复用成功结果';
  for(const key of keys){
    const row=el('div','package-row','',fields);
    row.dataset.plugin=key;
    const message=el('span','package-message','',row);
    message.setAttribute('role','status');
    const action=btn(row,'package-action','检查',()=>start([key],data[key]?.state==='available'?'install':'check'));
    const notes=el('details','package-notes','',fields);
    el('summary','','本版变化',notes);
    const detail=el('div','','',notes);
    links[key].after(row,notes);
    rows[key]={row,message,action,notes,detail};
  }
  const active=()=>keys.some(k=>Object.hasOwn(phases,data[k]?.state));
  const call=args=>ctx.backend.call('pluginUpdate',args,{timeout:5000});
  const error=()=>({state:'error',message:'暂时无法连接更新服务'});
  function draw(){
    const working=active();
    notify(keys.filter(k=>data[k]?.state==='available').length);
    all.disabled=working;
    all.textContent=working?(keys.some(k=>data[k]?.state==='checking')?'检查中…':'更新中…'):'检查更新';
    for(const key of keys){
      const {row,message,action,notes,detail}=rows[key], item=data[key]||{},state=item.state;
      row.hidden=links[key].hidden&&!state;
      row.dataset.state=state||'ready';
      const statuses={current:'✓ 已是最新版本',available:'发现新版 v'+item.version,
        absent:'用量统计未安装',ahead:'本地版本较新',installed:'✓ 已更新至 v'+item.version,
        error:item.message||'检查失败，请重试'};
      message.textContent=state==='downloading'&&item.message?item.message:phases[state]||statuses[state]||'尚未检查';
      message.title='xiningovo/codex-'+key;
      action.disabled=working;
      action.hidden=!!phases[state]||state==='absent';
      action.textContent=state==='available'?'一键更新':state==='error'?'重试':'检查';
      action.setAttribute('aria-label',action.textContent+names[key]+(state==='available'?'至 v'+item.version:''));
      action.title=state==='available'?'校验、备份并更新'+names[key]+'，随后热重载扩展':'检查'+names[key]+'的最新正式版';
      notes.hidden=state!=='available'||!item.notes;
      if(notes.hidden)notes.open=false;
      if(!notes.hidden)detail.textContent=item.notes;
    }
    clearTimeout(timer);
    if(observing){
      animate(xiUpdatePose(tracking.map(key=>data[key])));
      if(!working)observing=false;
    }
    if(working&&(visible()||observing)&&!disposed)timer=setTimeout(refresh,550);
  }
  async function refresh(){
    if(disposed||(!visible()&&!observing)||!ctx.backend?.call)return;
    const seq=++epoch;
    try{
      const result=await call({action:'status'});
      if(disposed||seq!==epoch)return;
      for(const key of keys)data[key]=result?.[key]||null;
    }catch{
      if(disposed||seq!==epoch)return;
      for(const key of keys)if(phases[data[key]?.state])data[key]=error();
    }
    draw();
  }
  async function start(selected,action){
    if(disposed||!visible()||active())return;
    const seq=++epoch;
    const requests=action==='install'&&selected.length===2?
      [{key:'all',action,target:Object.fromEntries(selected.map(k=>[k,data[k].version]))}]:
      selected.map(key=>({key,action,target:data[key]?.version}));
    observing=true;tracking=selected;
    for(const key of selected)data[key]={state:action==='install'?'preparing':'checking'};
    draw();
    clearTimeout(timer);
    await Promise.all(requests.map(async args=>{
      let result;
      try{result=await call(args)}catch{}
      if(!disposed&&seq===epoch){
        for(const key of args.key==='all'?selected:[args.key])data[key]=result?.[key]||error();
      }
    }));
    if(!disposed&&seq===epoch)draw();
  }
  draw();
  function install(offers,selected){
    for(const offer of offers)data[offer.key]={...offer,state:'available'};
    start(selected,'install');
  }
  return {refresh,draw,install,dispose(){disposed=true;epoch++;clearTimeout(timer)}};
}
function xiQuotaDescription(row){
  const [status,amount]=row||[];
  if(status==='reset')return '周期已变';
  if(!Number.isFinite(amount))return '暂无快照';
  if(amount===0)return '快照未变';
  return amount.toLocaleString('zh-CN',{maximumFractionDigits:3})+' 个百分点';
}
// One page per group. Controls stay mounted while switching tabs so focus,
// progress, unsaved edits and per-page scroll positions are preserved.
function xiSettingPages(parent,btn,version,done,history,restartAction,preheatAction){
  const head=el('div','settings-head','',parent);
  const avatar=el('span','settings-avatar','',head);
  avatar.setAttribute('aria-hidden','true');
  el('h3','','小白龙设置',head);
  const about=btn(head,'settings-version','v'+version,()=>history(about));
  about.setAttribute('aria-label','小白龙 v'+version+'，查看更新日志');
  about.setAttribute('aria-expanded','false');
  about.title='查看小白龙更新日志';
  if(preheatAction)preheatAction(head,'settings-preheat');
  if(restartAction)restartAction(head,'settings-restart');
  const finish=btn(head,'settings-done','完成',done);
  finish.title='关闭设置，定时预热需单独保存';
  const nav=el('div','settings-nav','',parent);
  nav.setAttribute('role','tablist');nav.setAttribute('aria-label','设置分类');
  const tabs=new Map(),pages={},labels=[['look','外观'],['actions','互动'],['alerts','提醒'],['tasks','任务'],['updates','更新']];
  const body=el('div','settings-body','',parent),resetScroll=new Set();
  const ui={pages,show,flag};
  for(const [id,label] of labels){
    const tab=btn(nav,'',label,()=>show(id,true));
    tab.dataset.tab=id;tab.id='xi-tab-'+id;tab.setAttribute('role','tab');
    tab.setAttribute('aria-controls','xi-settings-'+id);
    const page=el('section','settings-page','',body);
    page.id='xi-settings-'+id;page.dataset.page=id;
    page.setAttribute('role','tabpanel');page.setAttribute('aria-labelledby',tab.id);
    tabs.set(id,tab);pages[id]=page;
  }
  function show(id,focus=false){
    if(!tabs.has(id))id='look';
    if(parent.dataset.active==='tasks'){ui.todayLeave?.();ui.workbenchLeave?.();ui.handoffLeave?.();ui.navLeave?.();ui.boardLeave?.();ui.inboxLeave?.()}
    if(parent.dataset.active==='look'&&id!=='look')ui.leaveLook?.();
    if(parent.dataset.active==='actions'&&id!=='actions')ui.leaveActions?.();
    for(const [key,tab] of tabs){
      const current=key===id;
      tab.setAttribute('aria-selected',String(current));tab.tabIndex=current?0:-1;
      pages[key].hidden=!current;
    }
    parent.dataset.active=id;
    // Chromium ignores scrollTop writes while a panel has display:none.
    // Reset only the first time each page is revealed after reopening.
    if(resetScroll.delete(id))pages[id].scrollTop=0;
    if(id==='look'){ui.onLook?.();ui.onShortcuts?.()}
    if(id==='actions')ui.onActions?.();
    if(id==='updates')ui.onUpdates?.();
    if(focus)tabs.get(id).focus?.({preventScroll:true});
    ui.onShow?.();
  }
  function flag(id,count,description){
    const tab=tabs.get(id);
    if(!tab)return;
    if(count){tab.dataset.count=String(count);tab.title=description;tab.setAttribute('aria-label',tab.textContent+'，'+description)}
    else {delete tab.dataset.count;tab.title='';tab.removeAttribute('aria-label')}
  }
  nav.addEventListener('keydown',e=>{
    const i=labels.findIndex(([id])=>tabs.get(id)===e.target);
    if(i<0||e.altKey||e.metaKey||e.ctrlKey)return;
    const n=labels.length,index={ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,Home:0,End:n-1}[e.key];
    if(!Number.isInteger(index))return;
    e.preventDefault();e.stopPropagation();show(labels[index][0],true);
  });
  ui.open=id=>{
    if(!avatar.firstChild){
      const image=parent.closest('.dock')?.querySelector('.portrait img')?.cloneNode?.(false);
      if(image){image.hidden=false;image.alt='';avatar.appendChild(image)}
    }
    for(const key of tabs.keys())resetScroll.add(key);
    show(id,true);
  };
  show('look');
  return ui;
}
const xiWarmReasons={
  cancelled:'计划或绑定已变化，已停止补跑',waiting:'等待连接恢复',expired:'补跑时限已过',
  active:'周期已激活',exhausted:'额度已用完',unknown:'缺少额度快照',
  completed:'成功',limited:'额度受限',rejected:'服务拒绝',invalid:'回复不完整',transport:'已提交，结果未知',
  disconnected:'未连接 CC Switch',binding:'绑定已变更',offline:'网络离线',unsent:'连接失败，未发送',
  pending:'预热中',interrupted:'结果未确认',cooldown:'冷却跳过',busy:'预热进行中',storage:'无法安全保存预热记录'
};
const xiMarkColors=['','#7550b8','#266fc2','#188572','#b55277','#aa6819','#526485'];
const xiMarkNames=['自动','紫罗兰','湖蓝','青绿','玫瑰','琥珀','雾蓝'];
function xiWarmProfiles(ctx){
  let key='',rows=[],labels=new Map();
  const valid=v=>Array.isArray(v)&&v.length===4&&[1,2,3,4].every(n=>v.some(r=>r?.slot===n&&
    typeof r.name==='string'&&r.name.length<=16&&xiMarkColors.includes(r.color)));
  function use(audit){
    const id=audit?.profile;
    const k=/^[0-9a-f]{32}$/.test(id)?'warm-labels-v1-'+id:'';
    // History and statistics use the route audit's masked labels, never the quota directory.
    labels=new Map((k&&Array.isArray(audit.accounts)?audit.accounts:[])
      .filter(a=>typeof a.label==='string'&&a.label.includes('***')&&a.label.includes('@'))
      .map(a=>[a.slot,a.label]));
    if(k===key)return;
    key=k;rows=[];
    if(k)try{const stored=ctx.storage.get(k);if(valid(stored))rows=stored}catch{}
  }
  function save(next){
    if(!key||!ctx.storage||next.length&&!valid(next))return false;
    try{
      ctx.storage.set(key,next);rows=next;
      api.changed?.();return true;
    }catch{return false}
  }
  const api={use,save,key:()=>key,get:slot=>rows.find(r=>r.slot===slot),
    order(accounts,defaults=false){
      const sorted=[...accounts].sort((a,b)=>Number(!!b.current)-Number(!!a.current)||a.slot-b.slot);
      return defaults||!rows.length?sorted:rows.map(r=>sorted.find(a=>a.slot===r.slot)).filter(Boolean);
    },
    name(slot){return api.get(slot)?.name||labels.get(slot)||'账号 '+slot},
    label(slot){return labels.get(slot)||'账号 '+slot},
    mark(node,slot){
      const color=api.get(slot)?.color;
      node.toggleAttribute('data-color',!!color);node.style.setProperty('--mark',color||'');
    }};
  return api;
}
function xiWarmBoard(ctx,ui,card,btn,refresh,profiles){
  const board=el('div','warm-board','',card);
  board.hidden=true;
  const top=el('div','warm-board-top','',board),nav=el('div','warm-board-nav','',top);
  const status=btn(nav,'warm-status','账号状态',()=>switchView('status'));
  const history=btn(nav,'warm-history','预热历史',()=>switchView('history'));
  const stats=btn(nav,'warm-statistics','统计',()=>switchView('stats'));
  const edit=btn(nav,'warm-edit','备注',()=>switchView('edit'));
  const check=btn(top,'warm-check','检查状态',()=>checkNow());
  check.title='只核对本机路由和连接，不发送预热请求';
  const live=el('div','warm-live','',board),list=el('div','warm-account-list','',live);
  const foot=el('div','warm-board-foot','',live),counter=el('span','warm-countdown','',foot);
  const all=btn(foot,'warm-all','全部预热',e=>send(e));
  const past=el('div','warm-past','',board),tools=el('div','warm-board-foot','',past);
  el('span','','近 30 天 · 本机',tools);
  const exportBtn=btn(tools,'warm-export','导出脱敏记录',e=>exportRows(e));
  const records=el('div','warm-entries','',past);
  const more=btn(past,'warm-more','更早记录',()=>readHistory(cursor));
  const summary=el('div','warm-stats','',board),periods=el('div','warm-board-foot','',summary);
  const range=el('div','','',periods);
  const ranges=[7,30].map(days=>btn(range,'warm-period','近 '+days+' 天',()=>{period=days;showStats()}));
  btn(periods,'warm-recount','刷新统计',()=>readStats());
  const report=el('div','warm-stats-report','',summary);
  const editor=el('div','warm-editor','',board);
  el('div','warm-edit-help','最多 16 字，留空用默认名。排序不改变绑定。',editor);
  const fields=el('div','warm-fields','',editor),editorFoot=el('div','warm-board-foot','',editor);
  btn(editorFoot,'warm-edit-reset','恢复默认',()=>startEdit(true));
  const submit=btn(editorFoot,'warm-edit-save','保存备注',e=>saveMarks(e));
  const info=el('div','warm-board-info','',board);info.setAttribute('role','status');
  let plan=null,view='status',period=7,totals=null,draft=null,working=0,checking=false,exporting=false,alive=false,dead=false,
    generation=0,cursor=0,timer=0,due=0,queued=0,recheck=0;
  let rendered=[];
  const rpc=(action,data={},timeout=15000)=>ctx.backend.call('startupUpdate',{action,...data},{timeout});
  // A click during a preview can reuse its in-flight local history read.
  let firstPage=null;
  ui.firstBatches=()=>firstPage||(firstPage=Promise.resolve().then(()=>rpc('warmHistory',{before:0}))
    .finally(()=>{firstPage=null}));
  const allowed=e=>e?.isTrusted&&alive&&!dead&&!document.hidden&&document.hasFocus?.()!==false;
  const stamp=ms=>new Date(ms).toLocaleString('zh-CN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  const duration=ms=>Number.isFinite(ms)?(ms<1000?ms+' ms':(ms/1000).toFixed(1)+' 秒'):'';
  const countdown=ms=>{
    const t=Math.max(0,Math.ceil(ms/1000));
    return [Math.floor(t/3600),Math.floor(t/60)%60,t%60].map(v=>String(v).padStart(2,'0')).join(':');
  };
  function note(text,error=false){info.textContent=text;info.dataset.error=String(error)}
  function describe(item){
    if(!item)return '尚无预热记录';
    if(/^http50[234]$/.test(item.reason)){
      const code='HTTP '+item.reason.slice(4);
      const state=item.state==='transport'?'网关失败':xiWarmReasons[item.state]||'未确认';
      return [state,code,item.retries>0?'累计重试 '+item.retries+' 次':'',duration(item.ms)].filter(Boolean).join(' · ');
    }
    const retried=item.retries>0?(item.state==='completed'?'重连恢复':'重连 '+item.retries+' 次'):'';
    return [xiWarmReasons[item.state]||'未确认',duration(item.ms),retried].filter(Boolean).join(' · ');
  }
  function setTab(){
    for(const [key,button,page] of [['status',status,live],['history',history,past],['stats',stats,summary],['edit',edit,editor]]){
      button.setAttribute('aria-pressed',String(view===key));page.hidden=view!==key;
    }
    check.hidden=view!=='status';
  }
  function switchView(value){
    if(value===view)return;
    view=value;generation++;setTab();note('');
    if(value==='history')readHistory();
    if(value==='stats')readStats();
    if(value==='edit')startEdit();
  }
  function startEdit(reset=false){
    const accounts=plan?.audit?.accounts||[];
    submit.disabled=accounts.length!==4||!profiles.key();
    fields.replaceChildren();draft=null;
    if(submit.disabled){note('请先核对 CC Switch 连接和账号绑定。',true);return}
    const ordered=profiles.order(accounts,reset);
    draft={key:profiles.key(),reset,rows:ordered.map(({slot})=>{
      const saved=!reset&&profiles.get(slot);
      return {slot,name:saved?.name||'',color:saved?.color||''};
    })};
    drawEditor();note(reset?'保存后恢复默认名称、颜色和顺序。':'备注仅保存在本机，不写入历史导出。');
  }
  function drawEditor(){
    fields.replaceChildren();
    draft.rows.forEach((entry,index)=>{
      const {slot}=entry;
      const row=el('div','warm-edit-row','',fields);row.dataset.slot=String(slot);
      const line=el('div','warm-edit-line','',row);
      const number=el('span','warm-number',String(slot).padStart(2,'0'),line);
      const input=el('input','warm-alias','',line);
      input.type='text';input.maxLength=16;input.autocomplete='off';input.spellcheck=false;
      input.setAttribute('aria-label',profiles.label(slot)+' 备注');input.placeholder=profiles.label(slot);
      input.value=entry.name;input.oninput=()=>{entry.name=input.value;draft.reset=false};
      for(const step of [-1,1]){
        const target=index+step,up=step<0;
        const move=btn(line,up?'warm-up':'warm-down',up?'↑':'↓',()=>{
          if(!draft.rows[target])return;
          const rows=draft.rows;[rows[index],rows[target]]=[rows[target],rows[index]];
          draft.reset=false;drawEditor();
          const node=fields.children[target];
          node.querySelector('button:not(:disabled)').focus({preventScroll:true});
        });
        move.disabled=!draft.rows[target];
        move.title=(up?'上移':'下移')+profiles.label(slot);move.setAttribute('aria-label',move.title);
      }
      const colors=el('div','warm-colors','',row);
      const paint=()=>{
        number.toggleAttribute('data-color',!!entry.color);number.style.setProperty('--mark',entry.color);
        [...colors.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(xiMarkColors[i]===entry.color)));
      };
      xiMarkColors.forEach((color,i)=>{
        const chip=btn(colors,'warm-swatch','',()=>{entry.color=color;draft.reset=false;paint()});
        chip.title=xiMarkNames[i];chip.setAttribute('aria-label',profiles.label(slot)+' · '+chip.title);
        chip.style.setProperty('--swatch',color||'#9071c4');
      });
      paint();
    });
  }
  function saveMarks(e){
    if(!allowed(e)||!draft)return;
    if(draft.key!==profiles.key()){note('绑定已改变，请重新打开备注。',true);return}
    const rows=draft.rows.map(r=>({...r,name:r.name.trim()}));
    if(!profiles.save(draft.reset?[]:rows)){note('未能保存，请重新检查账号。',true);return}
    records.replaceChildren();report.replaceChildren();totals=null;
    draw(plan);note(draft.reset?'已恢复默认显示。':'已保存，账号中心已同步。');
  }
  async function readStats(){
    const id=++generation;
    if(!totals)report.textContent='正在汇总本机记录…';
    let r;
    try{r=await rpc('warmStats')}catch{}
    if(id!==generation||dead||!alive||view!=='stats')return;
    totals=r?.state==='ready'?r.periods:null;
    showStats();
  }
  function showStats(){
    ranges.forEach((b,i)=>b.setAttribute('aria-pressed',String(period===[7,30][i])));
    const data=totals?.find(d=>d.days===period);
    if(!data){report.textContent='暂时无法读取记录，请刷新统计。';return}
    const total=data.total;
    report.replaceChildren();
    const fraction=g=>g.sent?g.success+'/'+g.sent:'—';
    const time=g=>duration(g.meanMs)||'—';
    const amount=g=>g.unknown?(g.tokens?exact(g.tokens)+'*':'未知'):exact(g.tokens);
    const cards=el('div','warm-stats-cards','',report);
    const rate=total.sent?Number((total.success*100/total.sent).toFixed(1))+'%':'—';
    for(const [name,text] of [['成功率',rate],['平均耗时',time(total)],['Token',amount(total)]]){
      el('b','',text,el('div','',name,cards));
    }
    const grid=el('div','warm-stats-table','',report);
    for(const text of ['账号','成功/提交','耗时','Token'])el('span','',text,grid);
    for(const account of profiles.order(plan?.audit?.accounts||data.accounts)){
      const g=data.accounts.find(a=>a.slot===account.slot);
      if(!g)continue;
      const name=el('span','warm-stat-name',profiles.name(g.slot),grid);
      name.title=name.textContent;profiles.mark(name,g.slot);
      for(const value of [fraction(g),time(g),amount(g)])el('span','',value,grid);
    }
    const detail=['成功 '+total.success+' / '+total.sent,'跳过 '+total.skipped,'未提交 '+total.unsent];
    if(total.pending)detail.push('进行中 '+total.pending);
    el('div','warm-stats-note',detail.join(' · '),report);
    el('div','warm-stats-note','按账号每次提交计算成功率，排除进行中。平均耗时只计有记录的成功请求。'+
      (total.unknown?' * 有 '+total.unknown+' 次 Token 未知，仅显示已记录用量。':''),report);
  }
  function tick(){
    if(!alive||dead||!plan||board.hidden||document.hidden)return;
    const now=Date.now(),ready=plan.audit?.state==='ready'&&plan.available;
    const next=plan.next&&plan.enabled&&!plan.needsSync?plan.next:0;
    counter.textContent=next?(next>now?'距下次 '+countdown(next-now):'等待执行结果'):plan.needsSync?'计划需重新启用':'定时已关闭';
    let eligible=0;
    for(const {account,button,sub} of rendered){
      const cooling=account.until>now,active=working===-1||working===account.slot;
      if(!cooling)eligible++;
      const item=account.last;
      button.disabled=!!working||checking||!ready||cooling;
      button.textContent=cooling?countdown(account.until-now).slice(3):active?'执行中':'预热';
      button.title=cooling?'冷却剩余 '+countdown(account.until-now):'仅预热 '+profiles.name(account.slot)+'，可能消耗少量额度';
      const time=item&&new Date(item.at).toDateString()===new Date(now).toDateString()?stamp(item.at).slice(-5):item?stamp(item.at):'';
      const text=active&&!cooling?'正在预热…':item?time+' · '+describe(item):'尚无预热记录';
      if(sub.textContent!==text){sub.textContent=text;sub.title=item?stamp(item.at)+' · '+describe(item):text}
      sub.dataset.tone=active||!item?'':item.state==='completed'?'ok':'warn';
    }
    all.disabled=!!working||checking||!ready||!eligible;
    all.textContent=working===-1?'预热中…':!eligible&&rendered.length?'全部冷却中':eligible>0&&eligible<4?'预热其余 '+eligible+' 个':'全部预热';
    all.title='并发预热可用账号，跳过冷却中的账号。网关错误只逐个重试失败账号';
    check.disabled=checking||!!working;check.textContent=checking?'检查中…':'检查状态';
    if(!checking&&!working&&queued&&now>=queued){queued=0;checkNow(true)}
    else if(!checking&&!working&&!queued&&next&&now>=next+1500&&due!==next){
      due=next;recheck=0;checkNow(true);
    }
  }
  function draw(p){
    const previous=plan;
    plan=p;board.hidden=!p?.stack;clearInterval(timer);timer=0;
    if(board.hidden||dead||!alive)return;
    profiles.use(p.audit);setTab();
    list.replaceChildren();rendered=[];
    for(const account of profiles.order(p.audit?.accounts||[])){
      const row=el('div','warm-account','',list);
      row.dataset.slot=String(account.slot);
      profiles.mark(el('span','warm-number',String(account.slot).padStart(2,'0'),row),account.slot);
      const column=el('div','','',row);
      const label=el('strong','',profiles.get(account.slot)?.name||account.label||'账号 '+account.slot,column);
      label.title=account.label||label.textContent;
      const sub=el('span','warm-result','',column);
      const button=btn(row,'warm-one','预热',e=>send(e,account.slot));
      button.setAttribute('aria-label','预热 '+label.textContent);
      rendered.push({account,sub,button});
    }
    // A task may start several seconds late, or after a sleeping PC wakes.
    // Poll only its status, never issue a second warmup from the countdown.
    const now=Date.now();
    if(!p.enabled||p.needsSync||p.revision!==previous?.revision||p.last?.at>=due)due=0;
    const running=p.audit?.state==='busy'||p.last?.state==='running';
    if(p.last?.state==='waiting')queued=now+15000;
    else if(running)queued=now+3000;
    else if(due&&now-due<=3600000&&recheck<5)queued=now+[2500,5000,10000,20000,30000][recheck++];
    else queued=0;
    tick();timer=setInterval(tick,1000);
    if(view==='history')readHistory();
    if(view==='stats')readStats();
    if(view==='edit'&&draft?.key!==profiles.key())startEdit();
  }
  async function checkNow(quiet=false){
    if(checking||working||!alive||dead)return;
    checking=true;tick();
    let p;
    try{p=await refresh()}catch{}
    checking=false;
    if(!alive||dead)return;
    if(!p&&quiet&&recheck<5){recheck++;queued=Date.now()+5000}
    tick();
    if(!quiet)note(p?.audit?.state==='ready'?'已核对 4 条路由，未发送预热请求。':xiWarmReasons[p?.audit?.state]||'暂时无法检查连接。',p?.audit?.state!=='ready');
  }
  async function send(e,slot){
    if(!allowed(e)||working||checking)return;
    working=slot||-1;tick();note('正在检查网络和 CC Switch…');
    ui.warmCue?.({state:'running'},'board');
    let result;
    try{result=await rpc(slot?'warmSlot':'warmup',slot?{slot}:{},125000)}catch{}
    ui.warmCue?.(result||{state:'error'},'board');
    working=0;
    if(!alive||dead)return;
    const message=xiWarmSummary(result)||xiWarmReasons[result?.state]||'结果未确认，请查看历史，未自动重发。';
    note(message,result?.state!=='ready'&&result?.state!=='skipped');
    await checkNow(true);
  }
  function record(row){
    const group=el('details','warm-entry','',records),summary=el('summary','','',group);
    group.dataset.batch=String(row.id);
    const line=el('div','warm-entry-head','',summary),items=row.items;
    const ok=items.filter(r=>r.state==='completed').length;
    const skip=items.filter(r=>['cooldown','active','exhausted','unknown'].includes(r.state)).length;
    const known=items.every(r=>Number.isFinite(r.tokens)||['cooldown','offline','binding','disconnected','unsent','active','exhausted','unknown'].includes(r.state));
    const amount=known?items.reduce((n,r)=>n+(r.tokens||0),0).toLocaleString()+' Token':'Token 未知';
    el('b','',(row.origin==='scheduled'?(row.resumed?'定时补跑':'定时'):row.origin==='recovery'?'恢复后预热':'手动')+(row.smart?' · 智能':''),line);
    el('span','',stamp(row.at),line);
    const count=el('b','',skip===items.length?'未发送':ok+'/'+items.length+' 成功',line);
    count.dataset.tone=ok===items.length?'ok':ok+skip===items.length?'':'warn';
    const recovered=items.filter(r=>r.state==='completed'&&r.retries>0).length;
    const elapsed=row.ms==null?(items.some(r=>r.state==='pending')?'执行中':'耗时未记录'):(row.imported?'约 ':'')+duration(row.ms);
    el('div','warm-entry-body',[elapsed,amount,
      recovered?'恢复 '+recovered+' 个':'',skip?'跳过 '+skip+' 个':''].filter(Boolean).join(' · '),summary);
    for(const item of profiles.order(items))el('div','warm-entry-body',profiles.name(item.slot)+'　'+describe(item)+
      (Number.isFinite(item.tokens)?' · '+item.tokens+' Token':'')+
      (item.retries&&item.reason&&!/^http50[234]$/.test(item.reason)?'（'+({unsent:'本机连接失败',offline:'网络离线',disconnected:'CC Switch 断开'}[item.reason]||'重连')+'）':''),group);
  }
  let revealFirst=false;
  async function readHistory(before=0){
    const id=++generation;
    if(!before&&!records.childElementCount)more.hidden=true;
    more.disabled=true;
    let r;
    try{r=await (before?rpc('warmHistory',{before}):ui.firstBatches())}catch{}
    if(id!==generation||dead||!alive)return;
    more.disabled=false;
    if(!Array.isArray(r?.rows)){note('历史暂时无法读取，请稍后再试。',true);return}
    const open=new Set([...records.querySelectorAll('details[open]')].map(n=>n.dataset.batch));
    if(!before)records.replaceChildren();
    if(!before&&!r.rows.length)el('div','warm-entry-body','近 30 天暂无记录。',records);
    for(const row of r.rows){
      record(row);
      if(open.has(String(row.id)))records.lastElementChild.open=true;
    }
    if(revealFirst&&!before){
      const first=records.querySelector('details');
      if(first)first.open=true;
      revealFirst=false;
    }
    cursor=r.rows.at(-1)?.id||0;more.hidden=!r.more;
  }
  async function exportRows(e){
    if(!allowed(e)||exporting)return;
    exporting=exportBtn.disabled=true;
    let r;
    try{r=await rpc('warmExport')}catch{}
    exporting=exportBtn.disabled=false;
    if(!dead&&alive&&view==='history')note(r?.state==='ready'?'已导出 '+r.count+' 批记录到 '+r.path:'导出失败，请检查本机保存目录。',r?.state!=='ready');
  }
  function stop(){alive=false;clearInterval(timer);timer=0;generation++}
  return {draw,checkNow,stop,start(){alive=true;setTab()},history(){switchView('history');ui.pages.tasks.scrollTop=0},
    jump(key){
      revealFirst=key==='history';
      switchView(key);
      return key==='history'?history:status;
    },
    close(){stop();view='status';revealFirst=false;draft=null;totals=null;records.replaceChildren();report.replaceChildren();note('')},dispose(){dead=true;stop()}};
}
function xiWarmSummary(row){
  if(row?.state==='waiting')return '等待连接恢复 · '+row.pending?.length+' 个账号未提交';
  if(row?.state==='expired')return '已过补跑时限，未提交的账号已停止等待';
  if(row?.stack&&['disconnected','binding','offline','storage','interrupted'].includes(row.state))return xiWarmReasons[row.state];
  if(!Number.isSafeInteger(row?.total)||row.total<=0)return '';
  if(row.stack&&row.state==='skipped'&&row.cooldown===row.total)return '10 分钟冷却中，本次未重复发送';
  const text=[row.smart&&row.state==='skipped'?'本次未发送':'已预热 '+row.completed+'/'+row.total];
  for(const [key,label] of [['active','周期有效'],['exhausted','额度用完'],['unknown','无快照']]){
    if(row[key]>0)text.push(label+' '+row[key]);
  }
  if(row.recovered>0)text.push((row.gatewayRecovered?'重试成功 ':'重连恢复 ')+row.recovered);
  if(row.gatewayFailed>0)text.push('网关失败 '+row.gatewayFailed);
  const reasons=row.stack?[['rejected','服务拒绝'],['transport','已提交，结果未知'],['interrupted','结果未确认'],['invalid','回复不完整'],['unsent','连接失败，未发送']]:
    row.managed&&row.failed>0&&row.failed===row.model+row.rejected+row.transport+row.invalid?
    [['model','模型不可用'],['rejected','服务拒绝'],['transport','连接异常'],['invalid','验证未通过']]:[['failed','请求失败']];
  for(const [key,label] of [['login',row.managed?'托管授权不可用':'本地会话不可用'],['limited','额度受限'],['cooldown',row.managed?'冷却中':'近期已预热'],...reasons]){
    const count=row[key]-(key==='transport'?(row.gatewayFailed||0):0);
    if(count>0)text.push(label+' '+count);
  }
  return text.join(' · ');
}
// The scheduler lives outside the page. Only read it when the user visits Tasks.
function xiWarmPlan(ctx,ui,btn,profiles){
  const card=el('section','warm-plan','',ui.pages.tasks);
  card.setAttribute('aria-label','定时预热');
  const head=el('div','warm-plan-head','',card);
  el('h4','warm-plan-title','定时预热',head);
  const state=el('span','warm-plan-state','读取中',head);
  state.tabIndex=-1;
  const scope=el('div','warm-plan-info warm-plan-scope','',card);
  const next=el('div','warm-plan-info','',card);
  const last=el('div','warm-plan-hint','',card);
  const wait=el('div','warm-wait','',card);wait.hidden=true;
  const board=xiWarmBoard(ctx,ui,card,btn,()=>load(true),profiles);
  const mode=el('div','warm-mode','',card);
  mode.hidden=true;
  const modeText=el('div','','智能定时预热',mode);
  el('span','','只预热 5 小时周期已结束的账号。',modeText);
  const toggle=btn(mode,'warm-smart-toggle','关闭',()=>{
    if(!plan?.stack||busy)return;
    chooseMode(toggle.getAttribute('aria-pressed')!=='true');changed();
  });
  toggle.setAttribute('aria-label','智能定时预热');
  function chooseMode(value){toggle.setAttribute('aria-pressed',String(value));toggle.textContent=value?'已启用':'未启用'}
  const times=el('div','warm-plan-times','',card);
  const hint=el('div','warm-plan-hint','',card);
  const footer=el('div','warm-plan-footer','',card);
  const apply=btn(footer,'warm-plan-apply','开启定时预热',e=>save(e,true));
  const pause=btn(footer,'warm-plan-off','关闭',e=>save(e,false));
  pause.setAttribute('aria-label','关闭定时预热');
  const retry=btn(footer,'warm-plan-retry','重新读取',()=>load());
  const note=el('div','warm-plan-note','',card);
  note.setAttribute('role','status');
  let plan=null,editing=false,disposed=false,busy=false,seq=0;
  const clock=/^([01]\d|2[0-3]):[0-5]\d$/;
  const results={ready:'已执行',skipped:'无需预热',running:'执行中',error:'执行失败',partial:'部分完成',
    timeout:'执行超时',unavailable:'预热工具不可用',interrupted:'未确认结果',busy:'已有预热正在执行',disconnected:'未连接到 CC Switch',binding:'预热路由已变更',cancelled:'计划变更，已取消'};
  function tell(text,error=false){note.textContent=text;note.dataset.error=String(error)}
  function inputs(){return [...times.querySelectorAll('input')]}
  function controls(){
    const on=!!plan?.enabled;
    pause.hidden=!on;pause.disabled=busy;
    toggle.disabled=busy;
    retry.hidden=busy||!!plan;
    apply.hidden=!plan;
    apply.disabled=busy||!plan?.available||(on&&!editing&&!plan?.needsSync);
    apply.textContent=busy?'正在保存…':on?(plan.needsSync?'重新启用':'保存修改'):'开启定时预热';
    for(const c of times.querySelectorAll('button,input'))c.disabled=busy;
  }
  function changed(){
    editing=true;controls();tell('更改尚未保存');
  }
  function render(values,focus=-1){
    times.replaceChildren();
    values.forEach((value,i)=>{
      const row=el('div','warm-plan-slot','',times);
      const input=el('input','','',row);
      input.type='time';input.step='60';input.value=value;input.required=true;
      input.setAttribute('aria-label','每日预热时间 '+(i+1));
      input.oninput=changed;
      if(values.length>1){
        const del=btn(row,'','×',()=>{
          const copy=inputs().map(t=>t.value);
          copy.splice(i,1);render(copy,Math.min(i,copy.length-1));changed();
        });
        del.setAttribute('aria-label','移除第 '+(i+1)+' 个时间');
      }
    });
    if(values.length<8)btn(times,'warm-plan-add','＋ 添加时间',()=>{
      const copy=inputs().map(t=>t.value);
      const [h,m]=(copy.at(-1)||'01:00').split(':');
      const proposed=String((+h+5)%24).padStart(2,'0')+':'+m;
      render([...copy,copy.includes(proposed)?'':proposed],copy.length);changed();
    });
    inputs()[focus]?.focus({preventScroll:true});
  }
  function show(p,preserve=false){
    plan=p;if(!preserve)editing=false;
    mode.hidden=!p.stack;if(!preserve)chooseMode(p.smart===true);
    state.dataset.on=String(p.enabled&&!p.needsSync&&p.available);
    state.textContent=p.needsSync?'需重新启用':p.enabled?(p.available?'已开启':'不可用'):'已关闭';
    const all=p.scope==='all',audit=p.audit;
    scope.textContent=all?'全部账号 · '+(audit?.total&&(!p.stack||audit.ready)?(p.stack?'CC Switch 聚合路由 ':p.managed?'CC Switch 托管绑定 ':'本地会话可用 ')+audit.ready+'/'+audit.total:
      audit?.state==='busy'?'预热进行中':audit?.state==='binding'?'预热路由已变更':p.stack?'未连接到 CC Switch 聚合路由':p.managed?'未连接到 CC Switch 适配版':'暂时无法核对本地会话'):'';
    scope.hidden=!all;
    const fmt=ms=>new Date(ms).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
    next.textContent=p.enabled&&!p.needsSync&&p.available&&p.next?'下次 '+fmt(p.next)+' · 每天':'每天 · 本机时间';
    last.textContent=p.last?.at?'上次 '+fmt(p.last.at)+' · '+(xiWarmSummary(p.last)||results[p.last.state]||'未确认结果'):'';
    wait.hidden=p.last?.state!=='waiting';
    wait.textContent=wait.hidden?'':'账号 '+p.last.pending.join('、')+' 等待重连，将在 '+fmt(p.last.expires)+' 前复查。只补未提交的账号。';
    const why=p.stack?(audit?.state==='disconnected'?'请启动原版 CC Switch，确认聚合已开启，再点「检查状态」。':
      audit?.state==='binding'?'账号或路由与原绑定不一致，请先核对，已暂停提交。':
      audit?.state==='storage'?'无法读取冷却记录，为避免重复已暂停提交。':'请保持原版 CC Switch 在后台运行。HTTP 502、503、504 仅逐个重试失败账号，每个最多 2 次。成功或结果不明时不重发。断网后 1 小时内只补未提交的定时请求。'):
      p.managed?'预热由 CC Switch 适配版执行，请保持它在后台运行。':
      all&&audit?.login?audit.login+' 个账号缺少可用于预热的本地会话。CC Switch 中的托管授权仍可能有效。':'';
    hint.textContent=why+(p.stack?'每个账号独立冷却 10 分钟。':all?'手动和定时预热均包含当前账号与使用中的账号，10 分钟内不重复发送。':'当前工具仅预热空闲的非当前账号。')+
      '每个账号可能消耗少量额度。启用后由 Windows 在登录期间运行，关闭 Codex 也有效。错过后 1 小时内只补最近一次。';
    board.draw(p);
    if(preserve){controls();return}
    render(p.times);
    if(!p.available)tell('未找到兼容的 CC-Warmup 工具，定时预热不可用。',true);
    else if(p.needsSync)tell('计划已失效，请重新启用。',true);
    else tell('');
    controls();
  }
  const request=(action,data={})=>ctx.backend.call('startupUpdate',{action,...data},{timeout:15000});
  const failure=r=>({conflict:'已有同名任务，未覆盖。',busy:'预热计划正在更新，请稍后重试。',stale:'计划已变更，请重新打开任务页。',
    unavailable:'预热工具缺失或版本不匹配。',unsupported:'请更新小白龙直启版后再设置。',invalid:'请填写有效且不重复的时间。'}[r?.state]);
  async function load(refresh=false){
    if(!refresh)board.start();
    if(disposed||busy)return;
    const n=++seq;
    let r;
    try{r=await request('warmPlanRead')}catch{}
    if(disposed||n!==seq)return;
    if(r?.state==='ready'&&Array.isArray(r.times)){
      if(editing&&r.revision!==plan.revision){board.draw(r);tell(failure({state:'stale'}),true)}
      else show(r,editing);
      return r;
    }
    else if(editing||refresh)tell(failure(r)||'检查失败，请稍后重试。',true);
    else{
      board.draw(null);mode.hidden=true;
      plan=null;state.textContent='暂不可用';state.dataset.on='false';
      times.replaceChildren();scope.textContent=next.textContent=last.textContent=hint.textContent='';
      tell(failure(r)||'暂时无法读取预热计划，请重试。',true);controls();
    }
  }
  async function save(e,enabled){
    if(!e?.isTrusted||disposed||busy||!plan||document.hidden||document.hasFocus?.()===false)return;
    const values=enabled?inputs().map(t=>t.value):plan.times;
    const bad=values.findIndex((t,i)=>!clock.test(t)||values.indexOf(t)!==i);
    if(bad>=0){tell('请填写有效且不重复的时间。',true);inputs()[bad]?.focus();return}
    const n=++seq;
    // Keep Esc within the dock even when a synchronous save completes
    // before Chromium blurs the newly disabled button.
    state.focus({preventScroll:true});
    busy=true;controls();tell('正在更新计划…');
    let r;
    try{r=await request('warmPlanSave',{enabled,times:[...values].sort(),revision:plan.revision,
      ...(plan.stack?{smart:enabled?toggle.getAttribute('aria-pressed')==='true':!!plan.smart}:{})})}catch{}
    if(disposed||n!==seq)return;
    busy=false;
    if(r?.state==='ready'&&r.enabled===enabled&&Array.isArray(r.times)){
      show(r);
      if(!r.needsSync)tell(enabled?'计划已保存，从下个时间点生效。':'定时预热已关闭。');
    }else{
      if(r?.state==='stale')editing=false;
      tell(failure(r)||'保存失败，请核对计划状态后重试。',true);controls();
    }
    if(!ui.pages.tasks.hidden&&card.getRootNode().activeElement===state&&document.hasFocus?.())
      (plan?.stack?toggle:inputs()[0])?.focus({preventScroll:true});
  }
  controls();retry.hidden=true;
  return {load,pause:board.stop,updated:()=>board.checkNow(true),history:board.history,jump:board.jump,
    close(){board.close();if(!busy){editing=false;seq++}},dispose(){board.dispose();disposed=true;seq++}};
}
function xiPreheat(ctx,dock,btn,signal){
  let disposed=false,busy=false,reset=null;
  const nodes=[];
  const labels={idle:'预热',working:'预热中…',ready:'已预热',partial:'部分完成',error:'预热失败',skipped:'已跳过',busy:'进行中',disconnected:'未连接',binding:'检查路由'};
  const set=(state,row)=>{
    const detail=xiWarmSummary(row);
    for(const node of nodes){
      node.textContent=detail&&Number.isInteger(row.completed)&&!['skipped','disconnected','binding'].includes(state)?row.completed+'/'+row.total:labels[state]||labels.idle;
      node.disabled=state==='working';
      node.setAttribute('aria-busy',String(state==='working'));
      node.title=detail||({working:'正在预热账号和本地缓存',ready:'账号预热和本地缓存准备完成',partial:'部分预热未完成',
        error:'账号预热未完成，请检查本机登录与预热工具',busy:'已有预热正在执行',skipped:'本次无需预热',disconnected:'未连接到 CC Switch，请检查本机预热配置',binding:'预热路由或账号绑定已变化，本次未发送'}[state]||'预热账号和本地缓存，可能消耗少量额度');
      node.setAttribute('aria-label',detail||'一键预热 Codex');
    }
  };
  async function run(event){
    if(!event?.isTrusted||disposed||busy||document.hidden||document.hasFocus?.()===false)return;
    busy=true;clearTimeout(reset);set('working');
    signal?.({state:'running'},'quick');
    try{
      const tasks=[ctx.backend.call('startupUpdate',{action:'preheat'},{timeout:12000}),
        ctx.backend.call('startupUpdate',{action:'warmup'},{timeout:125000})];
      const usage=ctx.get?.('xiningUsagePreheatV1');
      if(typeof usage?.run==='function')tasks.push(usage.run());
      const rows=await Promise.allSettled(tasks);
      const account=rows[1]?.value;
      const cached=rows.every((r,i)=>i===1||r.value?.state==='ready');
      const result=account?.state==='ready'?(cached?'ready':'partial'):
        ['partial','busy','skipped','disconnected','binding'].includes(account?.state)?account.state:'error';
      set(result,account);
      signal?.({...account,state:result},'quick');
    }catch{set('error');signal?.({state:'error'},'quick')}
    busy=false;
    if(!disposed)onComplete?.();
    reset=setTimeout(()=>{if(!disposed&&!busy)set('idle')},5000);
  }
  function button(parent,cls){
    const node=btn(parent,cls,'预热',run);node.title='预热账号和本地缓存，可能消耗少量额度';node.setAttribute('aria-label','一键预热 Codex');
    node.setAttribute('aria-live','polite');nodes.push(node);return node;
  }
  const quick=button(dock,'preheat-quick');
  let onComplete;
  return {button,parent:quick,after(fn){onComplete=fn},dispose(){disposed=true;clearTimeout(reset);for(const node of nodes)node.remove()}};
}
// No startup RPC. Only the local host that implements the guarded operation
// advertises this capability. A click opens an in-page confirmation first.
function xiRestart(ctx,dock,btn,save){
  let dialog,trigger,confirm,cancel,note,serial=0,ticket='',submitting=false,disposed=false;
  const messages={
    updating:'正在安装更新，请等安装结束后再试。',
    multiple:'检测到多个 Codex 窗口。请先保存任务并关闭多余窗口。',
    busy:'已有重启请求正在处理，请稍后再试。',
    expired:'确认已过期。请关闭提示并重新点击「重启」。',
    declined:'Codex 没有同意退出。已保留当前窗口。',
    unsupported:'当前直启版暂不支持重启，请检查本机安装。',
    error:'未能完成重启。请关闭提示后再试。'
  };
  const call=(action,key)=>ctx.backend.call('restartCodex',key?{action,ticket:key}:{action},{timeout:30000});
  function release(key){if(key)call('cancel',key).catch(()=>{})}
  function close(){
    if(submitting||!dialog?.open)return;
    serial++;release(ticket);ticket='';
    dialog.close();
    if(!disposed&&trigger?.isConnected)trigger.focus({preventScroll:true});
  }
  function fail(state){
    submitting=false;
    note.textContent=messages[state]||messages.error;
    cancel.textContent='关闭';cancel.disabled=false;confirm.hidden=true;
    cancel.focus({preventScroll:true});
  }
  async function submit(event){
    if(!event.isTrusted||!ticket||submitting||disposed||!dialog.open||document.hidden||!document.hasFocus())return;
    submitting=true;
    const key=ticket;ticket='';
    confirm.disabled=cancel.disabled=true;
    confirm.textContent='正在重启…';
    note.textContent='正在请求 Codex 退出。窗口关闭后会自动重新打开一次。';
    try{
      save();
      const result=await call('confirm',key);
      if(!disposed&&dialog.open)fail(result?.state);
    }catch{if(!disposed&&dialog.open)fail('error')}
  }
  function build(){
    dialog=el('dialog','restart-dialog','',dock.getRootNode());
    dialog.setAttribute('aria-labelledby','xi-restart-title');
    dialog.setAttribute('aria-describedby','xi-restart-text');
    el('h3','','重启 Codex？',dialog).id='xi-restart-title';
    note=el('p','','',dialog);note.id='xi-restart-text';
    note.setAttribute('role','status');
    const footer=el('footer','','',dialog);
    cancel=btn(footer,'restart-cancel','取消',close);
    cancel.autofocus=true;
    confirm=btn(footer,'restart-confirm','确认重启',submit);
    dialog.oncancel=e=>{e.preventDefault();close()};
    dialog.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();close()}};
    dialog.onclick=e=>{
      if(e.target!==dialog)return;
      const r=dialog.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();
    };
  }
  async function show(event){
    if(!event.isTrusted||disposed||dialog?.open||submitting||document.hidden||!document.hasFocus())return;
    const turn=++serial;
    trigger=event.currentTarget;
    if(!dialog)build();
    note.textContent='正在运行的任务可能中断，请先保存草稿。重启后会自动加载小白龙和用量统计。';
    cancel.textContent='取消';cancel.disabled=false;
    confirm.textContent='确认重启';confirm.disabled=true;confirm.hidden=false;
    dialog.showModal();cancel.focus({preventScroll:true});
    try{
      const result=await call('prepare');
      if(disposed||turn!==serial||!dialog.open){release(result?.ticket);return}
      if(result?.state!=='ready'||!result.ticket)return fail(result?.state);
      ticket=result.ticket;confirm.disabled=false;
    }catch{if(!disposed&&turn===serial)fail('error')}
  }
  function button(parent,cls){
    const node=btn(parent,cls,'重启',show);
    node.title='重启 Codex';
    node.setAttribute('aria-label',node.title);
    node.setAttribute('aria-haspopup','dialog');
  }
  button(dock,'restart-quick');
  return {button,open:()=>!!dialog?.open,dispose(){disposed=true;serial++;release(ticket);dialog?.close();dialog?.remove()}};
}
function xiControls(ctx,dock,size,options,layout,save,blocked=()=>false,animate=()=>{}){
  const pane=el('section','tools','',dock);
  pane.hidden=true;pane.setAttribute('aria-label','小白龙设置');
  const settingsRoot=el('div','settings-fields','',pane);
  const btn=(parent,cls,text,tap)=>{
    const node=el('button',cls,text,parent);node.type='button';node.onclick=tap;return node;
  };
  const version=ctx.manifest?.version||xiReleases[0].version;
  const restart=ctx.canRestartCodex===true&&typeof document.createElement('dialog').showModal==='function'?
    xiRestart(ctx,dock,btn,save):null;
  const preheat=ctx.canRestartCodex===true&&ctx.backend?.call?xiPreheat(ctx,dock,btn,(...args)=>ui.warmCue?.(...args)):null;
  const ui=xiSettingPages(settingsRoot,btn,version,()=>{close();size.focus?.({preventScroll:true})},from=>openHistory(own,from),restart?.button,preheat?.button);
  const profiles=xiWarmProfiles(ctx);
  const plan=preheat?xiWarmPlan(ctx,ui,btn,profiles):null;
  preheat?.after(()=>plan?.updated());
  const fields=ui.pages.updates;
  const scale=el('div','size-settings','',ui.pages.look);
  const title=el('div','widgetrow','',scale);
  el('h4','','角色大小',title);
  const value=el('output','','',title);
  const slider=el('input','','',scale);
  slider.type='range';slider.min='56';slider.max='240';slider.step='1';
  slider.setAttribute('aria-label','小白龙大小，像素');
  const choices=el('div','size-choices','',scale);
  const presets=new Map();
  const notice=el('section','recap','',dock);
  notice.setAttribute('role','status');notice.setAttribute('aria-live','polite');notice.hidden=true;
  const top=el('div','widgetrow','',notice);
  const caption=el('h4','','本轮完成',top);
  const dismiss=btn(top,'dismiss','×',()=>close());
  dismiss.setAttribute('aria-label','关闭用量提示');
  const number=el('div','number','',notice),tokens=el('span','','',number);
  el('small','',' Token',number);
  const heading=el('div','quota-caption','账户额度下降（快照差值）',notice);
  const quotas=['5 小时','每周'].map(label=>{
    const row=el('div','widgetrow','',notice);
    el('span','',label,row);return el('b','','',row);
  });
  const hint=el('div','note','',notice);
  let timer,last=null,thread,closing=false,reported='',pending=null,returnFocus=null,taskLoad=null;
  function close(){
    returnFocus=null;
    const bill=pending;
    plan?.close();
    ui.todayLeave?.();ui.workbenchLeave?.();ui.handoffLeave?.();ui.navLeave?.();ui.boardLeave?.();ui.inboxLeave?.();
    ui.leaveLook?.();
    ui.leaveActions?.();
    releaseSlider();
    leaveUpdate();
    clearTimeout(timer);pending=null;leaveHistory(false);
    save();
    pane.hidden=notice.hidden=true;dock.removeAttribute('data-panel');ui.onTaskTree?.();
    size.setAttribute('aria-expanded','false');
    if(!closing)layout();
    if(bill&&!closing)display(bill,false);
  }
  function apply(n,write,relayout=true){
    if(!Number.isFinite(n))return;
    options.size=Math.min(240,Math.max(56,Math.round(n)));
    slider.value=String(options.size);
    value.textContent=options.size+' px';
    slider.setAttribute('aria-valuetext',options.size+' 像素');
    slider.style.setProperty('--progress',(options.size-56)/184*100+'%');
    for(const [n,button] of presets)button.setAttribute('aria-pressed',String(n===options.size));
    if(write)save();
    if(relayout)layout();
  }
  ui.readSize=()=>options.size;
  // The wardrobe commits the new outfit and scenery in the same layout pass.
  ui.applyStyleSize=n=>apply(n,true,false);
  // Keep measurements in the page. Persist counts and the maximum displacement
  // only, never the pointer position, selected options, or the event sequence.
  let gesture=null,shift=0,dragFrames=0,framePending=false;
  function measure(g){
    if(!g||closing||pane.hidden||settingsRoot.hidden||ui.pages.look.hidden||
       g.w!==window.innerWidth||g.h!==window.innerHeight)return;
    const p=pane.getBoundingClientRect(),s=slider.getBoundingClientRect();
    shift=Math.max(shift,Math.abs(p.x-g.p.x),Math.abs(p.y-g.p.y),Math.abs(s.x-g.s.x),Math.abs(s.y-g.s.y));
    dragFrames++;
  }
  slider.oninput=()=>{
    apply(Number(slider.value),false);
    if(!gesture||framePending||typeof requestAnimationFrame!=='function')return;
    const g=gesture;g.changed=true;framePending=true;
    requestAnimationFrame(()=>{framePending=false;if(gesture===g)measure(g)});
  };
  function releaseSlider(){
    if(!pane.hasAttribute('data-resizing'))return;
    const g=gesture;gesture=null;
    pane.removeAttribute('data-resizing');
    for(const key of ['--hold-top','--hold-left','--hold-height','--hold-width'])pane.style.removeProperty(key);
    if(g?.changed&&!closing&&typeof requestAnimationFrame==='function')requestAnimationFrame(()=>{
      if(gesture||closing||pane.hidden)return;
      measure(g);report('size',pane);
    });
  }
  // Also protect an active gesture from unrelated layout changes in the
  // underlying chat, for instance when the composer grows while a task runs.
  slider.onpointerdown=e=>{
    if(e.button!==0||!pane.getBoundingClientRect)return;
    const rect=pane.getBoundingClientRect();
    gesture={p:rect,s:slider.getBoundingClientRect(),w:window.innerWidth,h:window.innerHeight,changed:false};
    pane.style.setProperty('--hold-top',rect.top+'px');
    pane.style.setProperty('--hold-left',rect.left+'px');
    pane.style.setProperty('--hold-height',rect.height+'px');
    pane.style.setProperty('--hold-width',rect.width+'px');
    pane.setAttribute('data-resizing','');
  };
  for(const event of ['pointerup','pointercancel','lostpointercapture','blur'])slider.addEventListener(event,releaseSlider);
  slider.onchange=()=>{apply(Number(slider.value),true);releaseSlider()};
  for(const [label,n] of [['小号',76],['默认',110],['大号',180]]){
    const p=btn(choices,'choice',label,()=>apply(n,true));p.title=n+' px';
    presets.set(n,p);
  }
  const recent=btn(ui.pages.tasks,'recent','最近一轮用量',()=>display(last,true));
  recent.hidden=true;
  const petId='xining-dragon',statsId='xining-usage';
  const own={id:petId,version,entries:xiReleases,label:'小白龙桌宠'};
  let usage=null,selected=own;
  const versionLink=btn(fields,'version-link',own.label,()=>openHistory(own));
  el('b','','v'+version,versionLink);
  versionLink.setAttribute('aria-label','小白龙桌宠 v'+version+'，查看历史更新日志');
  versionLink.setAttribute('aria-expanded','false');
  const statsLink=btn(fields,'version-link usage-version','用量统计',()=>{if(usage)openHistory(usage)});
  statsLink.hidden=true;statsLink.setAttribute('aria-expanded','false');
  const statsBadge=el('b','','',statsLink);
  const online=xiOnline(ctx,fields,{dragon:versionLink,usage:statsLink},btn,()=>!closing&&!pane.hidden&&!settingsRoot.hidden,animate,
    n=>ui.flag('updates',n,n+' 个插件可更新'));
  const stability=xiStability(ctx,fields,btn);
  ui.onUpdates=stability.refresh;
  function setUsage(data){
    if(closing)return;
    usage=data?.id===statsId&&data.entries?.[0]?.version===data.version?{...data,label:'用量统计'}:null;
    statsLink.hidden=!usage;
    if(usage){
      statsBadge.textContent='v'+usage.version;
      statsLink.setAttribute('aria-label','用量统计 v'+usage.version+'，查看更新日志');
    }
    online.draw();
  }
  const history=el('section','release-log','',pane);
  history.hidden=true;history.setAttribute('aria-label','更新日志');
  const nav=el('div','release-nav','',history);
  const back=btn(nav,'release-back','‹ 返回设置',()=>leaveHistory(true));
  const historyHeading=el('h4','','更新日志',nav);
  const dismissHistory=btn(nav,'release-close','×',()=>{close();size.focus?.({preventScroll:true})});
  dismissHistory.setAttribute('aria-label','关闭小白龙设置');
  const list=el('div','release-list','',history);
  list.setAttribute('tabindex','0');list.setAttribute('aria-label','各版本更新记录');
  // Keep the automatic card separate from the lazy, full release history.
  let card=null,done=false,busy=false,retryAt=0,ticket='',batch=[];
  const known=()=>{
    try{
      const saved=ctx.storage?.get('update-shown-v2');
      return Array.isArray(saved)?saved:[];
    }catch{return []}
  };
  const inFront=()=>!blocked()&&!closing&&!ctx.disposed&&!document.hidden&&dock.isConnected&&
    (!document.hasFocus||document.hasFocus())&&!dock.classList.contains('dragging');
  // Available downloads are separate from the one-time, post-install history.
  let launchDone=false,launchBusy=false,launchAt=0,claim='',waitingForSpace=false,failures=0;
  const startup=async(action,extra={})=>ctx.backend.call('startupUpdate',
    {action,openedAt:performance.timeOrigin,...extra},{timeout:5000});
  const room=()=>inFront()&&window.innerHeight>=260&&window.innerWidth>=230&&
    (!dock.checkVisibility||dock.checkVisibility({visibilityProperty:true,opacityProperty:true}));
  const canOffer=()=>done&&pane.hidden&&notice.hidden&&room();
  function finishOffer(clicked=false){
    if(!claim)return;
    const held=claim;claim='';
    const b=card.getBoundingClientRect();
    const visible=clicked||(room()&&b.width>10&&b.height>10&&b.top>=0&&b.left>=0&&
      b.bottom<=window.innerHeight+1&&b.right<=window.innerWidth+1&&
      (!card.checkVisibility||card.checkVisibility({visibilityProperty:true,opacityProperty:true})));
    launchDone=visible;launchAt=Date.now()+600;
    startup(visible?'shown':'cancel',{ticket:held}).catch(()=>{});
    if(!visible&&!closing)close();
  }
  function showOffers(result){
    claim=result.ticket;
    const offers=result.offers;
    const labels={dragon:'小白龙桌宠',usage:'用量统计'};
    card?.remove();
    const root=card=el('section','whats-new available-updates','',pane);
    root.setAttribute('aria-label','发现新版本');root.setAttribute('aria-live','polite');
    const head=el('div','release-nav','',root);
    el('h4','',offers.length===2?'✦ 两个插件有新版本':'✦ 发现新版本',head);
    btn(head,'update-close','×',close).setAttribute('aria-label','稍后更新');
    const body=el('div','release-list','',root);body.setAttribute('tabindex','0');
    function install(selected){
      if(root!==card||root.hidden||closing||ctx.disposed)return;
      leaveUpdate();
      dock.setAttribute('data-panel','size');
      ui.open('updates');
      online.install(offers,selected);
      layout();
    }
    for(const item of offers){
      const block=el('div','module-notes','',body);block.dataset.plugin=item.key;
      const tag=el('div','module-tag','',block);
      el('strong','',labels[item.key],tag);
      el('span','','v'+item.current+' → v'+item.version,tag);
      if(offers.length>1)btn(tag,'update-one','更新',()=>install([item.key]))
        .setAttribute('aria-label','只更新'+labels[item.key]);
      const [title,... lines]=String(item.notes||'').trim().split(/\r?\n/);
      el('h4','',title||'新版本已发布',block);
      if(lines.length)el('div','release-copy',lines.join('\n').trim().replace(/^- /gm,'• '),block);
    }
    const footer=el('footer','','',root);
    btn(footer,'defer','稍后',close).title='本次启动不再提醒';
    btn(footer,'accept install-offer',offers.length===2?'全部更新':'一键更新',
        ()=>install(offers.map(item=>item.key))).title='下载、校验、备份并热重载';
    settingsRoot.hidden=true;pane.hidden=false;pane.classList.add('reading');
    size.setAttribute('aria-expanded','true');dock.setAttribute('data-panel','update');
    layout();
    requestAnimationFrame(()=>requestAnimationFrame(()=>{if(!closing&&claim===result.ticket)finishOffer()}));
  }
  let startupPose=false;
  function pollStartup(){
    if(launchDone||launchBusy||claim||Date.now()<launchAt||!ctx.backend?.call||
       typeof requestAnimationFrame!=='function'||!globalThis.performance?.timeOrigin||closing||ctx.disposed)return;
    const ready=canOffer();
    if(waitingForSpace&&!ready)return;
    launchBusy=true;
    startup('poll',{ready}).then(result=>{
      failures=0;
      if(result?.animation||startupPose){
        animate(result?.animation||'');
        startupPose=result?.animation==='check'||result?.animation==='transfer';
      }
      if(result?.state==='wait'){
        waitingForSpace=!!result.waitingForSpace;launchAt=Date.now()+650;return;
      }
      if(result?.state!=='offer'||!result.ticket){launchDone=true;return}
      if(!canOffer()){
        launchAt=Date.now()+500;
        startup('cancel',{ticket:result.ticket}).catch(()=>{});return;
      }
      animate('ready');showOffers(result);
    }).catch(()=>{
      launchAt=Date.now()+2500;
      if(++failures>=3)launchDone=true;
    }).finally(()=>{launchBusy=false});
  }
  const send=async(action,params)=>ctx.backend.call('updateNotice',{action,release:version,...params});
  function finishUpdate(clicked=false){
    if(!ticket)return;
    const b=card.getBoundingClientRect();
    const visible=clicked||(inFront()&&b.top>=0&&b.left>=0&&b.bottom<=innerHeight+1&&b.right<=innerWidth+1&&
      (!card.checkVisibility||card.checkVisibility({opacityProperty:true,visibilityProperty:true})));
    if(!visible||b.width<10||b.height<10){
      const key=ticket;ticket='';busy=false;retryAt=Date.now()+500;
      send('cancel',{ticket:key}).catch(()=>{});
      if(!closing&&!clicked)close();
      return;
    }
    done=true;busy=false;
    const args={ticket,width:Math.round(b.width),height:Math.round(b.height)};
    ticket='';
    const shown=batch.map(item=>item.id+'@'+item.version);
    try{ctx.storage?.set('update-shown-v2',[...new Set([...known(),...shown])].slice(-64))}catch{}
    send('shown',args).catch(()=>{if(!closing)send('shown',args).catch(()=>{})});
  }
  function leaveUpdate(){
    if(!card||card.hidden)return;
    if(claim)finishOffer(true);
    if(ticket)finishUpdate(true);
    card.hidden=true;settingsRoot.hidden=false;pane.classList.remove('reading');
  }
  function buildUpdate(){
    const root=el('section','whats-new','',pane);
    root.setAttribute('aria-label','本次更新');root.setAttribute('aria-live','polite');
    const head=el('div','release-nav','',root);
    el('h4','',batch.length>1?'✦ 两个插件已更新':'✦ '+batch[0].label+'已更新',head);
    btn(head,'update-close','×',close).setAttribute('aria-label','关闭本次更新');
    const body=el('div','release-list','',root);
    body.setAttribute('tabindex','0');
    for(const item of batch){
      const release=item.entries[0];
      const block=el('div','module-notes','',body);
      block.dataset.plugin=item.id;
      const tag=el('div','module-tag','',block);
      if(batch.length>1)el('strong','',item.label,tag);
      el('span','','v'+item.version,tag);
      btn(tag,'all-releases','查看历史',()=>{leaveUpdate();openHistory(item)})
        .setAttribute('aria-label','查看'+item.label+'更新历史');
      el('h4','',release.title,block);
      const notes=el('ul','','',block);
      for(const text of release.notes)el('li','',text,notes);
    }
    const footer=el('footer','','',root);
    btn(footer,'accept','知道了',close);
    return root;
  }
  // Called from the existing composer lifecycle. Do not interrupt settings,
  // a completion notice, another window, or the session that installed the update.
  function checkUpdate(){
    if(restart?.open()||blocked())return;
    if(pending&&pane.hidden&&notice.hidden&&!closing){
      display(pending,false);return;
    }
    pollStartup();
    if(done||busy||!pane.hidden||!notice.hidden||Date.now()<retryAt||!inFront()||
       !ctx.backend?.call||typeof requestAnimationFrame!=='function'||!globalThis.performance?.timeOrigin||
       window.innerHeight<260||window.innerWidth<230)return;
    busy=true;
    const start=Date.now();
    send('claim',{openedAt:performance.timeOrigin,seen:known()}).then(result=>{
      if(result&&'usage' in result)setUsage(result.usage);
      if(result?.state==='seen'||result?.state==='later'){done=true;busy=false;return}
      if(result?.state!=='ready'||!result.ticket){busy=false;retryAt=Date.now()+1500;return}
      batch=(result.pending||[]).map(row=>[own,usage].find(item=>item?.id===row.id&&item.version===row.version));
      if(!batch.length||batch.some(item=>!item)||!inFront()||!pane.hidden||!notice.hidden||Date.now()-start>6000||
         (dock.checkVisibility&&!dock.checkVisibility({visibilityProperty:true,opacityProperty:true}))){
        busy=false;retryAt=Date.now()+500;
        send('cancel',{ticket:result.ticket}).catch(()=>{});return;
      }
      ticket=result.ticket;
      card?.remove();card=buildUpdate();
      settingsRoot.hidden=true;pane.hidden=card.hidden=false;pane.classList.add('reading');
      size.setAttribute('aria-expanded','true');dock.setAttribute('data-panel','update');
      layout();
      requestAnimationFrame(()=>requestAnimationFrame(()=>{if(!closing&&ticket===result.ticket)finishUpdate()}));
    }).catch(()=>{busy=false;retryAt=Date.now()+3000});
  }
  function populateHistory(){
    const key=selected.id+'@'+selected.version;
    if(list.dataset.history===key)return;
    list.dataset.history=key;list.replaceChildren();list.scrollTop=0;
    for(const entry of selected.entries){
      const item=el('details','','',list);
      const current=entry.version===selected.version;
      if(current)item.setAttribute('open','');
      if(entry.version)item.dataset.version=entry.version;
      const summary=el('summary','','',item);
      const body=el('span','entry-body','',summary);
      const meta=el('span','entry-meta','',body);
      el('b','','v'+entry.version,meta);
      if(current)el('em','','当前',meta);
      el('time','',entry.date,meta).setAttribute('datetime',entry.date);
      el('span','release-title',entry.title,body);
      const notes=el('ul','','',item);
      for(const line of entry.notes)el('li','',line,notes);
    }
  }
  const activeLink=()=>selected.id===statsId?statsLink:versionLink;
  let historyTrigger=null;
  function openHistory(item,from){
    ui.leaveLook?.();
    ui.leaveActions?.();
    selected=item;
    if(!from)ui.show('updates');
    historyTrigger=from||activeLink();
    historyHeading.textContent=item.label+'更新日志';
    populateHistory();
    settingsRoot.hidden=true;history.hidden=false;pane.classList.add('reading');
    historyTrigger.setAttribute('aria-expanded','true');
    dock.setAttribute('data-panel','history');layout();
    back.focus?.({preventScroll:true});
    report('history',pane);
  }
  function leaveHistory(restore){
    if(history.hidden)return;
    settingsRoot.hidden=false;history.hidden=true;pane.classList.remove('reading');
    historyTrigger?.setAttribute('aria-expanded','false');
    if(restore){
      dock.setAttribute('data-panel','size');layout();
      if(settingsRoot.dataset.active==='look')ui.onLook?.();
      online.refresh();
      historyTrigger?.focus?.({preventScroll:true});
    }
    historyTrigger=null;
  }
  function display(data,manual){
    if(!data)return;
    if(!manual&&blocked()){pending=data;return}
    clearTimeout(timer);
    if(!pane.hidden)save();
    pane.hidden=true;pending=null;
    notice.hidden=false;dock.setAttribute('data-panel','recap');
    size.setAttribute('aria-expanded','false');
    caption.textContent=manual?'最近一轮':'本轮完成';
    caption.title=new Date(data.at).toLocaleString('zh-CN');
    tokens.textContent=exact(data.tokens);
    const warnings=[];
    if(data.shared)warnings.push('有其他活动，含并行用量');
    if(data.quota?.some(r=>r[0]==='partial'))warnings.push('部分周期仅有轮内快照');
    if(data.quota?.some(r=>r[0]==='reset'))warnings.push('跨周期不计算差值');
    hint.textContent=warnings.join(' · ');hint.hidden=!warnings.length;
    heading.title='额度取自账户快照，可能包含其他会话和设备的变化。快照未变不代表没有消耗。';
    quotas.forEach((node,i)=>node.textContent=xiQuotaDescription(data.quota?.[i]));
    layout();
    if(!manual)timer=setTimeout(close,12000);
    report(manual?'recent':'finish',notice);
  }
  const seenPages=new Set();
  let sizeQueued=false,lastSize='';
  ui.onShow=()=>{
    ui.onTaskTree?.();
    if(settingsRoot.dataset.active==='tasks'&&!pane.hidden)taskLoad=plan?.load();
    else plan?.pause();
    report('size',pane);
  };
  function report(kind,box){
    if(!ctx.backend?.call||typeof requestAnimationFrame!=='function'||(reported===kind&&!['history','size'].includes(kind)))return;
    if(kind==='size'){
      if(sizeQueued||pane.hidden||settingsRoot.hidden)return;
      sizeQueued=true;
    }
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(kind==='size')sizeQueued=false;
      if(closing||document.hidden||!box.isConnected||box.hidden||
         (kind==='history'&&history.hidden)||(kind==='size'&&settingsRoot.hidden)||
         (box.checkVisibility&&!box.checkVisibility({opacityProperty:true,visibilityProperty:true})))return;
      const b=box.getBoundingClientRect();
      if(b.width<10||b.height<10||b.top<0||b.bottom>innerHeight+1||b.left<0||b.right>innerWidth+1)return;
      reported=kind;
      const extra=kind==='history'?{historyId:selected.id,shownVersion:selected.version,releases:list.querySelectorAll('details[data-version]').length,
        scrollable:list.scrollHeight>list.clientHeight}:{};
      if(kind==='size'){
        const id=settingsRoot.dataset.active,page=ui.pages[id];
        if(!page||page.hidden||page.clientHeight<1)return;
        seenPages.add(id);
        Object.assign(extra,{tabs:settingsRoot.querySelectorAll('[role=tab]').length,shownTabs:seenPages.size,
          previews:[...ui.pages.look.querySelectorAll('.mini-look img')].filter(i=>i.complete&&i.naturalWidth>0).length,
          overflowPx:Math.max(0,box.scrollWidth-box.clientWidth,page.scrollWidth-page.clientWidth),
          dragFrames:Math.min(dragFrames,100000),maxShiftPx:Math.ceil(shift)});
        const signature=JSON.stringify([b.width,b.height,extra]);
        if(signature===lastSize)return;
        lastSize=signature;
      }
      ctx.backend.call('rendered',{view:kind,width:Math.round(b.width),height:Math.round(b.height),...extra}).catch(()=>{});
    }));
  }
  function settings(tab){
    if(!pane.hidden){
      close();return;
    }
    clearTimeout(timer);notice.hidden=true;pane.hidden=false;
    size.setAttribute('aria-expanded','true');dock.setAttribute('data-panel','size');
    recent.hidden=!last;
    ui.open(typeof tab==='string'?tab:'look');
    online.refresh();
    if(ctx.backend?.call)Promise.resolve().then(()=>ctx.backend.call('usageHistory',{})).then(setUsage).catch(()=>{});
    apply(options.size,false);
  }
  size.setAttribute('aria-expanded','false');
  size.onclick=settings;
  function shortcut(key,restore){
    if(!pane.hidden||!notice.hidden||restart?.open())return;
    returnFocus=restore;
    if(key==='recent'){
      if(last){display(last,true);dismiss.focus({preventScroll:true})}
      return;
    }
    const tab=({styles:'look',partner:'actions',log:'updates'})[key]||'tasks';
    settings(tab);
    function reveal(target){
      const page=ui.pages[tab];
      if(!target||page.hidden||pane.hidden||closing)return;
      if(target.tabIndex<0)target.tabIndex=-1;
      page.scrollTop+=target.getBoundingClientRect().top-page.getBoundingClientRect().top-9;
      target.focus({preventScroll:true});
    }
    if(key==='log'){openHistory(own,versionLink);return}
    if(key==='styles'){reveal(ui.openStyles());return}
    if(key==='partner'){reveal(ui.partnerTarget());return}
    if(key==='tasks')reveal(ui.taskTarget);
    // Do not steal focus back after the user moves to another page or control.
    const load=taskLoad,root=dock.getRootNode(),focus=root.activeElement;
    load?.then(p=>{
      if(closing||load!==taskLoad||pane.hidden||ui.pages.tasks.hidden||root.activeElement!==focus)return;
      if(key==='tasks')reveal(ui.taskTarget);
      else if(p?.stack)reveal(plan.jump(key));
    });
  }
  function escape(e){
    if(e.isComposing||restart?.open())return;
    if(e.key==='Escape'&&(!pane.hidden||!notice.hidden)){
      e.stopPropagation();e.preventDefault();
      if(!history.hidden)leaveHistory(true);
      else if(ui.cancelStyleReplace?.())return;
      else if(ui.pages.tasks.hasAttribute('data-today'))ui.todayBack?.();
      else if(ui.pages.tasks.hasAttribute('data-workbench'))ui.workbenchBack?.();
      else if(ui.pages.tasks.hasAttribute('data-handoff'))ui.handoffBack?.();
      else if(ui.pages.tasks.hasAttribute('data-directory'))ui.navLeave?.(true);
      else if(ui.pages.tasks.hasAttribute('data-board'))ui.boardLeave?.(true);
      else if(ui.pages.tasks.hasAttribute('data-inbox'))ui.inboxLeave?.(true);
      else {
        const restore=returnFocus;
        close();
        if(restore)restore();else size.focus?.({preventScroll:true});
      }
    }
  }
  dock.addEventListener('keydown',escape,true);
  return {
    panel:()=>card&&!card.hidden?'update':!history.hidden?'history':!pane.hidden?'size':!notice.hidden?'recap':'',
    checkUpdate,
    sync(id,data,transition,silent=false){
      if(thread!==id){
        thread=id;last=null;recent.hidden=true;pending=null;
        if(!notice.hidden)close();
      }
      if(data?.recap){last=data.recap;recent.hidden=false}
      if(data?.phase?.state==='working'&&!notice.hidden&&caption.textContent==='本轮完成')close();
      if(transition!=='complete')return;
      const bill=data?.recap?.at===data?.phase?.at?data.recap:
        {at:data?.phase?.at,tokens:data?.selected?.[1]??null,quota:[]};
      last=bill;recent.hidden=false;
      if(silent)return;
      if(!pane.hidden){pending=bill;return}
      display(bill,false);
    },
    close,settings,ui,profiles,shortcut,hasRecent:()=>!!last,recent:()=>last,warmHistory(){settings('tasks');plan?.history()},
    dispose(){
      closing=true;restart?.dispose();preheat?.dispose();plan?.dispose();online.dispose();stability?.dispose();clearTimeout(timer);dock.removeEventListener('keydown',escape,true);
      if(claim)startup('cancel',{ticket:claim}).catch(()=>{});
      if(ticket)send('cancel',{ticket}).catch(()=>{});
    }
  };
}
