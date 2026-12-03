<script setup lang="ts">
import { nextTick, onMounted, ref } from 'vue';
import { Button, message } from 'antdv-next';
import AiLayout from './index.vue';
import PortalIcon from '@jeesite/core/portal/components/PortalIcon.vue';
import { fetchAiDocs } from '@jeesite/core/portal/api/ai';
import type { AiDoc } from '@jeesite/core/portal/types/domain';

interface ChatMsg {
  role: 'u' | 'a';
  text: string;
  cites?: string[];
  pending?: boolean;
}

/** 引导提问 */
const GUIDES = [
  '城市更新项目入库需要准备哪些材料？',
  '房屋安全隐患的排查处置流程是怎样的？',
  '一期建设方案里数据中台包含哪些能力？',
  '我上传的知识库里都有哪些内容？',
];

/** 会解析正文的文本类文件 */
const TEXT_EXT = ['txt', 'md', 'markdown', 'csv', 'json', 'log'];
/** 切句与去噪：标点、空白 */
const STOP_WORDS = /[，。？！、；：""''（）()【】[\]?.!\s]/g;

const docs = ref<AiDoc[]>([]);
const msgs = ref<ChatMsg[]>([]);
const draft = ref('');
const msgsBox = ref<HTMLElement | null>(null);
const fileInput = ref<HTMLInputElement | null>(null);

function today() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

function formatSize(bytes: number) {
  if (bytes > 1048576) return `${(bytes / 1048576).toFixed(1)} MB`;
  if (bytes > 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${bytes} B`;
}

async function scrollToBottom() {
  await nextTick();
  if (msgsBox.value) msgsBox.value.scrollTop = msgsBox.value.scrollHeight;
}

/** 基于知识库正文做二元词命中检索，命中句按命中数排序取前 3 段 */
function answerOf(question: string): { text: string; cites: string[] } {
  const normalized = question.replace(STOP_WORDS, ' ');
  const grams: string[] = [];
  for (let index = 0; index < normalized.length - 1; index += 1) {
    const gram = normalized.substr(index, 2).trim();
    if (gram.length === 2 && !grams.includes(gram)) grams.push(gram);
  }

  const hits: { doc: AiDoc; sent: string; score: number }[] = [];
  docs.value.forEach((doc) => {
    if (!doc.content) return;
    doc.content.split(/[。；;\n]/).forEach((line) => {
      const sent = String(line).trim();
      if (sent.length < 6) return;
      let score = 0;
      grams.forEach((gram) => {
        if (sent.includes(gram)) score += 1;
      });
      if (score > 0) hits.push({ doc, sent, score });
    });
  });
  hits.sort((a, b) => b.score - a.score);

  if (!hits.length) {
    if (docs.value.filter((item) => !!item.content).length) {
      return {
        text: `我在知识库（${docs.value.length} 篇）里没有检索到与「${question}」直接相关的段落。\n可以换个说法，或者上传对应的制度、方案文件后再问我。`,
        cites: [],
      };
    }
    return {
      text: `知识库里这 ${docs.value.length} 篇文档还没有可检索的正文，我没法给出有依据的回答。\n可以上传 txt / md / csv / json 这类文本文件，我会先解析正文再作答。`,
      cites: [],
    };
  }

  const top = hits.slice(0, 3);
  const cites: string[] = [];
  top.forEach((hit) => {
    if (!cites.includes(hit.doc.name)) cites.push(hit.doc.name);
  });

  let text = `根据你的知识库，我检索到 ${top.length} 处相关内容：\n\n`;
  top.forEach((hit, index) => {
    text += `${index + 1}. ${hit.sent}\n   ——《${hit.doc.name}》\n\n`;
  });
  text += `综合来看：${top
    .slice(0, 2)
    .map((hit) => hit.sent)
    .join('；')}。\n如果需要，我可以按条目整理成表格，或列出办理要点清单。`;

  return { text, cites };
}

function ask(text: string) {
  const question = String(text || '').trim();
  if (!question) return;

  msgs.value.push({ role: 'u', text: question });
  msgs.value.push({ role: 'a', text: '', pending: true });
  draft.value = '';
  scrollToBottom();

  const index = msgs.value.length - 1;
  window.setTimeout(() => {
    msgs.value[index] = { role: 'a', ...answerOf(question) };
    scrollToBottom();
  }, 720);
}

function sendDraft() {
  ask(draft.value);
}

function removeDoc(id: string) {
  docs.value = docs.value.filter((item) => item.id !== id);
  message.success('已从知识库移除');
}

function pickFile() {
  fileInput.value?.click();
}

function onFiles(event: Event) {
  const target = event.target as HTMLInputElement;
  const files = Array.from(target.files ?? []);
  target.value = '';
  files.forEach((file) => {
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    const doc: AiDoc = {
      id: `K${Date.now()}${Math.floor(Math.random() * 900)}`,
      name: file.name,
      size: formatSize(file.size),
      time: today(),
      content: '',
      seed: 0,
    };
    if (TEXT_EXT.includes(ext)) {
      const reader = new FileReader();
      reader.onload = () => {
        doc.content = String(reader.result || '').slice(0, 8000);
        docs.value.push(doc);
        message.success(`已解析并入库：${file.name}`);
      };
      reader.onerror = () => {
        docs.value.push(doc);
        message.error(`已入库（正文读取失败）：${file.name}`);
      };
      reader.readAsText(file);
    } else {
      docs.value.push(doc);
      message.success(`已入库：${file.name}`);
    }
  });
}

async function loadDocs() {
  try {
    docs.value = await fetchAiDocs();
  } catch {
    docs.value = [];
  }
}

onMounted(loadDocs);
</script>

<template>
  <AiLayout active="asst">
    <div class="ai-asst">
      <aside class="ai-kb">
        <div class="kb-h">
          <span>我的知识库</span>
          <em>{{ docs.length }} 篇</em>
        </div>
        <Button type="dashed" class="kb-up" :auto-insert-space="false" @click="pickFile">
          <template #icon>
            <PortalIcon name="upload" :size="14" />
          </template>
          上传本地文档
        </Button>
        <input
          ref="fileInput"
          type="file"
          multiple
          hidden
          accept=".txt,.md,.markdown,.csv,.json,.log,.pdf,.doc,.docx"
          @change="onFiles"
        />
        <div class="kb-list">
          <div v-for="doc in docs" :key="doc.id" class="kb-item">
            <span class="kb-ic"><PortalIcon name="file" :size="14" /></span>
            <div class="kb-tx">
              <b :title="doc.name">{{ doc.name }}</b>
              <i>{{ doc.size }} · {{ doc.time }}{{ doc.seed ? ' · 预置' : ' · 已入库' }}</i>
            </div>
            <button type="button" class="kb-del" title="移除" @click="removeDoc(doc.id)">
              <PortalIcon name="trash" :size="13" />
            </button>
          </div>
        </div>
        <div class="kb-tip">txt / md / csv / json 会解析正文并用于问答；PDF / Word 在演示环境仅登记条目。</div>
      </aside>

      <section class="ai-chat">
        <div class="chat-h">
          <b>AI 助手</b>
          <span>基于你的知识库回答 · 共 {{ docs.length }} 篇文档</span>
        </div>

        <div ref="msgsBox" class="ai-msgs">
          <template v-if="msgs.length">
            <div v-for="(msg, index) in msgs" :key="index" class="ai-msg" :class="msg.role">
              <div v-if="msg.role === 'u'" class="ai-bub">{{ msg.text }}</div>
              <template v-else>
                <div class="ai-av">AI</div>
                <div v-if="msg.pending" class="ai-bub ai-typing"><i /><i /><i /></div>
                <div v-else class="ai-bub">
                  <div class="ai-tx">{{ msg.text }}</div>
                  <div v-if="msg.cites?.length" class="ai-cites">
                    <span v-for="cite in msg.cites" :key="cite" class="ai-cite">
                      <PortalIcon name="file" :size="12" />
                      {{ cite }}
                    </span>
                  </div>
                </div>
              </template>
            </div>
          </template>
          <div v-else class="ai-msg a">
            <div class="ai-av">AI</div>
            <div class="ai-bub">
              你好，我已经加载了你的知识库（{{ docs.length }} 篇）。可以直接问我文档里的内容，也可以上传新的文件让我先学习。
            </div>
          </div>
        </div>

        <div class="chat-f">
          <div class="ai-guides">
            <button v-for="item in GUIDES" :key="item" type="button" class="gq" @click="ask(item)">
              {{ item }}
            </button>
          </div>
          <div class="ai-inrow">
            <textarea
              v-model="draft"
              class="ai-in"
              placeholder="输入问题，回车发送（Shift+回车换行）"
              @keydown.enter.exact.prevent="sendDraft"
            />
            <Button type="primary" class="btn-send" :auto-insert-space="false" @click="sendDraft">
              <template #icon>
                <PortalIcon name="send" :size="13" />
              </template>
              发送
            </Button>
          </div>
        </div>
      </section>
    </div>
  </AiLayout>
</template>

<style scoped>
.ai-asst {
  display: grid;
  grid-template-columns: 296px minmax(0, 1fr);
  gap: 14px;
  height: calc(100vh - 206px);
  min-height: 520px;
}
.ai-kb {
  background: #fff;
  border: 1px solid #e7eff9;
  border-radius: 6px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.kb-h {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px 10px;
}
.kb-h span {
  font-size: 14px;
  font-weight: 700;
  color: #1b2a3a;
}
.kb-h em {
  font-style: normal;
  font-size: 14px;
  color: #5f88c2;
  background: #e9f2ff;
  border-radius: 9px;
  padding: 3px 8px;
}
.kb-up.ant-btn {
  width: calc(100% - 32px);
  margin: 0 16px 10px;
  height: 36px;
  border: 1px dashed #b9d3f5;
  border-radius: 6px;
  background: #f5faff;
  color: #2a68cc;
  font-size: 14px;
}
.kb-up.ant-btn:hover {
  border-color: #b9d3f5;
  background: #eaf4ff;
  color: #2a68cc;
}
.kb-list {
  flex: 1;
  overflow-y: auto;
  padding: 0 10px;
}
.kb-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 8px;
  border-radius: 5px;
}
.kb-item:hover {
  background: #f5f9ff;
}
.kb-ic {
  flex: 0 0 26px;
  width: 26px;
  height: 26px;
  border-radius: 6px;
  background: #eaf2ff;
  color: #3a78d8;
  display: flex;
  align-items: center;
  justify-content: center;
}
.kb-tx {
  flex: 1;
  min-width: 0;
}
.kb-tx b {
  display: block;
  font-size: 14px;
  font-weight: 600;
  color: #22303f;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.kb-tx i {
  font-style: normal;
  font-size: 12px;
  color: #93a1b2;
}
.kb-del {
  border: 0;
  background: transparent;
  color: #b7c5d6;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  display: flex;
}
.kb-del:hover {
  color: #e2574c;
  background: #fdf0ef;
}
.kb-tip {
  padding: 10px 16px;
  border-top: 1px solid #eef4fb;
  font-size: 12px;
  color: #93a1b2;
  line-height: 1.65;
}
.ai-chat {
  background: #fff;
  border: 1px solid #e7eff9;
  border-radius: 6px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.chat-h {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 13px 16px;
  border-bottom: 1px solid #eef4fb;
}
.chat-h b {
  font-size: 14px;
  color: #1b2a3a;
}
.chat-h span {
  font-size: 13px;
  color: #93a1b2;
}
.ai-msgs {
  flex: 1;
  overflow-y: auto;
  padding: 16px 18px;
  background: linear-gradient(180deg, #fbfdff, #fff);
}
.ai-msg {
  display: flex;
  gap: 10px;
  margin-bottom: 14px;
}
.ai-msg.u {
  justify-content: flex-end;
}
.ai-bub {
  max-width: 76%;
  padding: 10px 14px;
  border-radius: 10px;
  font-size: 14px;
  line-height: 1.8;
  color: #22303f;
  background: #f2f7fe;
  word-break: break-word;
}
.ai-msg.u .ai-bub {
  background: linear-gradient(135deg, #4a8ce6, #2a68cc);
  color: #fff;
  border-bottom-right-radius: 3px;
}
.ai-msg.a .ai-bub {
  border-bottom-left-radius: 3px;
}
.ai-tx {
  white-space: pre-wrap;
}
.ai-av {
  flex: 0 0 26px;
  width: 26px;
  height: 26px;
  border-radius: 7px;
  background: linear-gradient(135deg, #4a8ce6, #2a68cc);
  color: #fff;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
}
.ai-cites {
  margin-top: 8px;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.ai-cite {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #3a6fbb;
  background: #eef5ff;
  border-radius: 10px;
  padding: 3px 8px;
}
.ai-typing i {
  display: inline-block;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #9db6d4;
  margin: 0 2px;
  animation: ai-dot 1s infinite;
}
.ai-typing i:nth-child(2) {
  animation-delay: 0.15s;
}
.ai-typing i:nth-child(3) {
  animation-delay: 0.3s;
}
@keyframes ai-dot {
  0%,
  60%,
  100% {
    opacity: 0.3;
    transform: translateY(0);
  }
  30% {
    opacity: 1;
    transform: translateY(-3px);
  }
}
.chat-f {
  border-top: 1px solid #eef4fb;
  padding: 10px 12px 12px;
}
.ai-guides {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  margin-bottom: 8px;
}
.gq {
  border: 1px solid #dbe7f6;
  background: #f7faff;
  color: #3a6fbb;
  font-size: 13px;
  padding: 6px 14px;
  border-radius: 14px;
  cursor: pointer;
}
.gq:hover {
  background: #eaf3ff;
}
.ai-inrow {
  display: flex;
  gap: 8px;
  align-items: flex-end;
}
textarea.ai-in {
  flex: 1;
  height: 40px;
  max-height: 120px;
  resize: none;
  border: 1px solid #dfe8f4;
  border-radius: 6px;
  padding: 10px 12px;
  font-size: 14px;
  font-family: inherit;
  color: #22303f;
  outline: none;
  line-height: 1.4;
}
textarea.ai-in:focus {
  border-color: #9dc2f2;
  box-shadow: 0 0 0 3px #4892ff1f;
}
.btn-send.ant-btn {
  height: 40px;
  padding: 0 18px;
  border-radius: 6px;
  font-size: 14px;
}
@media (max-width: 920px) {
  .ai-asst {
    grid-template-columns: minmax(0, 1fr);
    height: auto;
  }
  .ai-kb {
    max-height: 260px;
  }
}
</style>
