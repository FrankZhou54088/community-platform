<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { api, session } from './api'
import { categories, demoComments, demoNotes } from './data'

const activeCategory = ref('全部')
const query = ref('')
const searching = ref(false)
const searchResults = ref([])
const searchMode = ref(false)
const moreOpen = ref(false)
const modal = ref(null)
const selectedNote = ref(null)
const selectedImage = ref(0)
const comments = ref([])
const commentsLoading = ref(false)
const loggedIn = ref(session.loggedIn)
const toast = reactive({ visible: false, message: '', kind: 'info' })
let toastTimer

const loginForm = reactive({ mode: 'password', phone: '', password: '', code: '', loading: false, codeLoading: false, countdown: 0 })
let countdownTimer
const publishForm = reactive({ title: '', content: '', category: '旅行', type: 0, files: [], previews: [], loading: false })
const commentText = ref('')
const following = ref(false)

const visibleNotes = computed(() => {
  if (searchMode.value) return searchResults.value
  if (activeCategory.value === '全部') return demoNotes
  return demoNotes.filter(note => note.category === activeCategory.value)
})

function notify(message, kind = 'info') {
  clearTimeout(toastTimer)
  Object.assign(toast, { visible: true, message, kind })
  toastTimer = setTimeout(() => { toast.visible = false }, 2600)
}

function requireLogin(next) {
  if (loggedIn.value) return true
  modal.value = 'login'
  notify(next ? `登录后即可${next}` : '请先登录')
  return false
}

async function runSearch() {
  const keyword = query.value.trim()
  if (!keyword) {
    searchMode.value = false
    searchResults.value = []
    return
  }
  searching.value = true
  searchMode.value = true
  try {
    const response = await api.searchNotes({ keyword, pageNo: 1 })
    searchResults.value = (response.data || []).map((item, index) => ({
      id: Number(item.noteId),
      type: item.type ?? 0,
      category: '全部',
      title: item.title || stripTags(item.highlightTitle) || '未命名笔记',
      content: '',
      creatorId: item.creatorId,
      creatorName: item.nickname || '社区分享平台用户',
      avatar: item.avatar || `https://api.dicebear.com/9.x/thumbs/svg?seed=${item.noteId}`,
      cover: item.cover,
      ratio: index % 3 === 0 ? 'tall' : 'wide',
      likeTotal: item.likeTotal || 0,
      commentTotal: item.commentTotal || 0,
      updateTime: item.updateTime
    }))
    if (!searchResults.value.length) notify('没有找到相关笔记，换个关键词试试')
  } catch (error) {
    const lowered = keyword.toLowerCase()
    searchResults.value = demoNotes.filter(note => `${note.title}${note.content}${note.category}`.toLowerCase().includes(lowered))
    notify('搜索服务暂未连接，已展示本地匹配结果', 'warning')
  } finally {
    searching.value = false
  }
}

function stripTags(value = '') { return value.replace(/<[^>]*>/g, '') }

function changeCategory(category) {
  activeCategory.value = category
  searchMode.value = false
  query.value = ''
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

async function openNote(note) {
  selectedNote.value = { ...note }
  selectedImage.value = 0
  following.value = false
  comments.value = note.id < 0 ? [...demoComments] : []
  modal.value = 'detail'
  if (note.id > 0) {
    if (!loggedIn.value) {
      notify('当前后端要求登录后查看真实笔记详情', 'warning')
      return
    }
    try {
      const response = await api.noteDetail(note.id)
      const detail = response.data || {}
      selectedNote.value = {
        ...note,
        ...detail,
        id: Number(detail.id || note.id),
        creatorName: detail.creatorName || note.creatorName,
        images: detail.imgUris?.length ? detail.imgUris : [note.cover].filter(Boolean),
        cover: detail.imgUris?.[0] || note.cover,
        likeTotal: note.likeTotal || 0,
        commentTotal: note.commentTotal || 0,
        liked: detail.isLiked === 1,
        collected: detail.isCollected === 1
      }
      loadComments(note.id)
    } catch (error) {
      notify(error.message || '笔记详情加载失败', 'error')
    }
  }
}

async function loadComments(noteId) {
  commentsLoading.value = true
  try {
    const response = await api.comments(noteId)
    comments.value = response.data || []
  } catch (error) {
    comments.value = []
  } finally {
    commentsLoading.value = false
  }
}

async function toggleLike(note = selectedNote.value, event) {
  event?.stopPropagation()
  if (!requireLogin('点赞')) return
  const next = !note.liked
  if (note.id > 0) {
    try { await (next ? api.likeNote(note.id) : api.unlikeNote(note.id)) }
    catch (error) { notify(error.message, 'error'); return }
  }
  note.liked = next
  note.likeTotal = Math.max(0, Number(note.likeTotal || 0) + (next ? 1 : -1))
}

async function toggleCollect() {
  if (!requireLogin('收藏')) return
  const note = selectedNote.value
  const next = !note.collected
  if (note.id > 0) {
    try { await (next ? api.collectNote(note.id) : api.uncollectNote(note.id)) }
    catch (error) { notify(error.message, 'error'); return }
  }
  note.collected = next
  notify(next ? '已收藏' : '已取消收藏')
}

async function toggleFollow() {
  if (!requireLogin('关注')) return
  const note = selectedNote.value
  const next = !following.value
  if (note.id > 0 && note.creatorId) {
    try { await (next ? api.follow(note.creatorId) : api.unfollow(note.creatorId)) }
    catch (error) { notify(error.message, 'error'); return }
  }
  following.value = next
}

async function submitComment() {
  const content = commentText.value.trim()
  if (!requireLogin('评论') || !content) return
  if (selectedNote.value.id > 0) {
    try { await api.publishComment({ noteId: selectedNote.value.id, content }) }
    catch (error) { notify(error.message, 'error'); return }
  }
  comments.value.unshift({
    commentId: Date.now(), userId: 0, nickname: '我', content, createTime: '刚刚', likeTotal: 0,
    avatar: 'https://api.dicebear.com/9.x/thumbs/svg?seed=Me'
  })
  selectedNote.value.commentTotal = Number(selectedNote.value.commentTotal || 0) + 1
  commentText.value = ''
  notify('评论已发布')
}

async function submitLogin() {
  if (!/^1\d{10}$/.test(loginForm.phone)) return notify('请输入正确的 11 位手机号', 'warning')
  if (loginForm.mode === 'password' && !loginForm.password) return notify('请输入密码', 'warning')
  if (loginForm.mode === 'code' && !loginForm.code) return notify('请输入验证码', 'warning')
  loginForm.loading = true
  try {
    const response = await api.login({
      phone: loginForm.phone,
      password: loginForm.mode === 'password' ? loginForm.password : undefined,
      code: loginForm.mode === 'code' ? loginForm.code : undefined,
      type: loginForm.mode === 'password' ? 2 : 1
    })
    session.token = response.data
    loggedIn.value = true
    modal.value = null
    notify('登录成功，欢迎回来', 'success')
  } catch (error) {
    notify(error.message || '登录失败，请检查服务状态', 'error')
  } finally {
    loginForm.loading = false
  }
}

async function sendCode() {
  if (!/^1\d{10}$/.test(loginForm.phone)) return notify('请先输入正确的手机号', 'warning')
  loginForm.codeLoading = true
  try {
    await api.sendCode(loginForm.phone)
    loginForm.countdown = 60
    countdownTimer = setInterval(() => {
      loginForm.countdown -= 1
      if (loginForm.countdown <= 0) clearInterval(countdownTimer)
    }, 1000)
    notify('验证码已发送', 'success')
  } catch (error) {
    notify(error.message || '验证码发送失败', 'error')
  } finally {
    loginForm.codeLoading = false
  }
}

async function logout() {
  try { await api.logout() } catch (_) { /* 清理本地登录态即可 */ }
  session.token = ''
  loggedIn.value = false
  moreOpen.value = false
  notify('已退出登录')
}

function openPublish() {
  if (!requireLogin('发布笔记')) return
  modal.value = 'publish'
}

function pickFiles(event) {
  const files = [...event.target.files].slice(0, 9 - publishForm.files.length)
  publishForm.files.push(...files)
  publishForm.previews.push(...files.map(file => URL.createObjectURL(file)))
  event.target.value = ''
}

function removeFile(index) {
  URL.revokeObjectURL(publishForm.previews[index])
  publishForm.files.splice(index, 1)
  publishForm.previews.splice(index, 1)
}

async function submitPublish() {
  if (!publishForm.title.trim()) return notify('请填写笔记标题', 'warning')
  if (!publishForm.files.length) return notify('请至少上传一张图片', 'warning')
  publishForm.loading = true
  try {
    const imgUris = []
    for (const file of publishForm.files) {
      const response = await api.upload(file)
      imgUris.push(response.data)
    }
    await api.publishNote({ type: 0, imgUris, title: publishForm.title.trim(), content: publishForm.content.trim() })
    modal.value = null
    notify('笔记发布成功', 'success')
    Object.assign(publishForm, { title: '', content: '', category: '旅行', type: 0, files: [], previews: [], loading: false })
  } catch (error) {
    notify(error.message || '发布失败，请检查后端服务', 'error')
  } finally {
    publishForm.loading = false
  }
}

function closeModal() {
  if (publishForm.loading || loginForm.loading) return
  modal.value = null
  commentText.value = ''
}

function handleKeydown(event) {
  if (event.key === 'Escape' && modal.value) closeModal()
}

onMounted(() => window.addEventListener('keydown', handleKeydown))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown)
  clearInterval(countdownTimer)
  clearTimeout(toastTimer)
  publishForm.previews.forEach(URL.revokeObjectURL)
})
</script>

<template>
  <div class="app-shell">
    <header class="topbar">
      <a class="brand" href="#" aria-label="社区分享平台首页" @click.prevent="changeCategory('全部')">
        <span class="brand-mark">社区分享平台</span>
        <span class="brand-note">发现真实、有趣的生活</span>
      </a>

      <form class="search-box" role="search" @submit.prevent="runSearch">
        <input v-model="query" aria-label="搜索社区分享平台" placeholder="搜索社区分享平台" @input="!query && runSearch()" />
        <button :class="{ spin: searching }" type="submit" aria-label="搜索">
          <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/></svg>
        </button>
      </form>

      <nav class="top-actions">
        <button @click="openPublish">创作中心</button>
        <a href="https://github.com" target="_blank" rel="noreferrer">项目主页</a>
      </nav>
    </header>

    <aside class="sidebar">
      <div class="side-main">
        <button class="side-item active" @click="changeCategory('全部')">
          <svg viewBox="0 0 24 24"><path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h5v-6h3v6h5V10"/></svg>
          <span>发现</span>
        </button>
        <button class="side-item" @click="openPublish">
          <svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/></svg>
          <span>发布</span>
        </button>
        <button v-if="!loggedIn" class="login-side" @click="modal = 'login'">登录</button>
        <button v-else class="profile-side" @click="moreOpen = !moreOpen">
          <img src="https://api.dicebear.com/9.x/thumbs/svg?seed=Me" alt="我的头像" />
          <span>我的社区分享平台</span>
        </button>
        <div class="login-benefits">
          <strong>{{ loggedIn ? '欢迎回来' : '马上登录即可' }}</strong>
          <p><span>✓</span> 刷到更懂你的优质内容</p>
          <p><span>♡</span> 收藏、点赞喜欢的笔记</p>
          <p><span>⌁</span> 与他人更好地互动交流</p>
        </div>
      </div>

      <div class="more-wrap">
        <div v-if="moreOpen" class="more-menu">
          <a href="#" @click.prevent="notify('这是社区分享平台前端作品页')">关于社区分享平台 <b>›</b></a>
          <a href="#" @click.prevent="notify('隐私与协议页面待接入')">隐私、协议 <b>›</b></a>
          <a href="#" @click.prevent="notify('如需帮助，请查看项目 README')">帮助与客服</a>
          <hr />
          <small>访问方式</small>
          <a href="#" @click.prevent="notify('快捷键：搜索 / 关闭 Esc')">键盘快捷键</a>
          <a href="#" @click.prevent="notify('浏览器菜单中可添加到桌面')">添加社区分享平台到桌面</a>
          <button v-if="loggedIn" class="logout-link" @click="logout">退出登录</button>
        </div>
        <button class="more-trigger" @click="moreOpen = !moreOpen">
          <svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
          <span>更多</span>
        </button>
      </div>
    </aside>

    <main class="content">
      <div class="category-bar" aria-label="内容分类">
        <button v-for="category in categories" :key="category" :class="{ active: activeCategory === category && !searchMode }" @click="changeCategory(category)">
          {{ category }}
        </button>
      </div>

      <div v-if="searchMode" class="result-head">
        <span>“{{ query }}” 的搜索结果</span>
        <button @click="query = ''; runSearch()">返回发现</button>
      </div>

      <section v-if="visibleNotes.length" class="masonry" aria-live="polite">
        <article v-for="note in visibleNotes" :key="note.id" class="note-card" tabindex="0" @click="openNote(note)" @keydown.enter="openNote(note)">
          <div class="cover-wrap" :class="note.ratio">
            <img :src="note.cover" :alt="note.title" loading="lazy" />
            <span v-if="note.type === 1" class="video-badge">
              <svg viewBox="0 0 24 24"><path d="m9 7 8 5-8 5z"/></svg>
            </span>
          </div>
          <h2>{{ note.title }}</h2>
          <div class="card-meta">
            <span class="author"><img :src="note.avatar" alt="" />{{ note.creatorName }}</span>
            <button class="like" :class="{ liked: note.liked }" :aria-label="note.liked ? '取消点赞' : '点赞'" @click="toggleLike(note, $event)">
              <svg viewBox="0 0 24 24"><path d="M20.8 4.7a5.5 5.5 0 0 0-7.8 0L12 5.8l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.4 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/></svg>
              <span>{{ note.likeTotal }}</span>
            </button>
          </div>
        </article>
      </section>

      <div v-else class="empty-state">
        <div>⌕</div>
        <h2>暂时没有找到相关笔记</h2>
        <p>试试其他关键词或分类吧</p>
      </div>
      <div v-if="visibleNotes.length" class="feed-end"><span></span>社区分享平台是有底线的<span></span></div>
    </main>

    <Transition name="toast">
      <div v-if="toast.visible" class="toast" :class="toast.kind">{{ toast.message }}</div>
    </Transition>

    <Transition name="fade">
      <div v-if="modal" class="modal-layer" @mousedown.self="closeModal">
        <section v-if="modal === 'login'" class="login-modal" role="dialog" aria-modal="true" aria-label="登录社区分享平台">
          <button class="close" aria-label="关闭" @click="closeModal">×</button>
          <div class="modal-logo">社区分享平台</div>
          <h2>登录后发现更多精彩</h2>
          <div class="login-tabs">
            <button :class="{ active: loginForm.mode === 'password' }" @click="loginForm.mode = 'password'">密码登录</button>
            <button :class="{ active: loginForm.mode === 'code' }" @click="loginForm.mode = 'code'">验证码登录</button>
          </div>
          <form @submit.prevent="submitLogin">
            <label><span>+86</span><input v-model.trim="loginForm.phone" maxlength="11" inputmode="numeric" placeholder="请输入手机号" /></label>
            <label v-if="loginForm.mode === 'password'"><input v-model="loginForm.password" type="password" placeholder="请输入密码" /></label>
            <label v-else class="code-field">
              <input v-model.trim="loginForm.code" maxlength="6" inputmode="numeric" placeholder="请输入验证码" />
              <button type="button" :disabled="loginForm.codeLoading || loginForm.countdown" @click="sendCode">{{ loginForm.countdown ? `${loginForm.countdown}s` : '获取验证码' }}</button>
            </label>
            <button class="primary-btn" :disabled="loginForm.loading">{{ loginForm.loading ? '登录中…' : '登录' }}</button>
          </form>
          <p class="agreement">登录即代表你同意《用户协议》和《隐私政策》</p>
        </section>

        <section v-else-if="modal === 'publish'" class="publish-modal" role="dialog" aria-modal="true" aria-label="发布笔记">
          <header><button class="close-inline" @click="closeModal">×</button><h2>发布笔记</h2><button class="publish-submit" :disabled="publishForm.loading" @click="submitPublish">{{ publishForm.loading ? '发布中…' : '发布' }}</button></header>
          <div class="publish-body">
            <div class="upload-grid">
              <div v-for="(preview, index) in publishForm.previews" :key="preview" class="upload-preview">
                <img :src="preview" alt="待上传图片" />
                <button aria-label="移除图片" @click="removeFile(index)">×</button>
              </div>
              <label v-if="publishForm.files.length < 9" class="upload-tile">
                <input type="file" accept="image/*" multiple @change="pickFiles" />
                <b>＋</b><span>上传图片</span><small>最多 9 张</small>
              </label>
            </div>
            <div class="publish-fields">
              <input v-model="publishForm.title" maxlength="40" placeholder="填写标题会有更多赞哦" />
              <textarea v-model="publishForm.content" maxlength="1000" placeholder="分享你的故事和此刻的想法…"></textarea>
              <div class="word-count">{{ publishForm.content.length }}/1000</div>
              <div class="topic-row"><span># 话题</span><button v-for="item in ['旅行', '美食', '穿搭']" :key="item" :class="{ active: publishForm.category === item }" @click="publishForm.category = item">{{ item }}</button></div>
            </div>
          </div>
        </section>

        <section v-else-if="modal === 'detail' && selectedNote" class="detail-modal" role="dialog" aria-modal="true" :aria-label="selectedNote.title">
          <button class="detail-close" aria-label="关闭" @click="closeModal">×</button>
          <div class="detail-media">
            <img v-if="selectedNote.images?.length || selectedNote.cover" :src="selectedNote.images?.[selectedImage] || selectedNote.cover" :alt="selectedNote.title" />
            <div v-else class="media-placeholder">图片加载中</div>
            <button v-if="selectedNote.images?.length > 1 && selectedImage > 0" class="image-prev" @click="selectedImage--">‹</button>
            <button v-if="selectedNote.images?.length > 1 && selectedImage < selectedNote.images.length - 1" class="image-next" @click="selectedImage++">›</button>
            <div v-if="selectedNote.images?.length > 1" class="image-dots"><i v-for="(_, index) in selectedNote.images" :key="index" :class="{ active: selectedImage === index }"></i></div>
          </div>
          <div class="detail-panel">
            <div class="detail-scroll">
              <header class="creator-row">
                <span><img :src="selectedNote.avatar" alt="" /><b>{{ selectedNote.creatorName }}</b></span>
                <button :class="{ followed: following }" @click="toggleFollow">{{ following ? '已关注' : '关注' }}</button>
              </header>
              <div class="note-copy">
                <h2>{{ selectedNote.title }}</h2>
                <p>{{ selectedNote.content || '作者暂未填写正文。' }}</p>
                <time>编辑于 {{ selectedNote.updateTime?.slice?.(0, 10) || '最近' }}</time>
              </div>
              <div class="comment-title">共 {{ selectedNote.commentTotal || comments.length }} 条评论</div>
              <div v-if="commentsLoading" class="comments-loading">评论加载中…</div>
              <div v-else-if="comments.length" class="comment-list">
                <article v-for="comment in comments" :key="comment.commentId" class="comment-item">
                  <img :src="comment.avatar" alt="" />
                  <div><b>{{ comment.nickname }}</b><p>{{ comment.content }}</p><small>{{ comment.createTime }}　 ♡ {{ comment.likeTotal || 0 }}　回复</small></div>
                </article>
              </div>
              <div v-else class="no-comments"><div>•••</div><p>这是一片荒地 <button @click="requireLogin('评论')">点击评论</button></p></div>
            </div>
            <footer class="detail-actions">
              <div class="comment-input">
                <input v-model="commentText" :placeholder="loggedIn ? '说点什么…' : '登录后评论'" @keyup.enter="submitComment" @focus="!loggedIn && requireLogin('评论')" />
                <button v-if="commentText" @click="submitComment">发送</button>
              </div>
              <button :class="{ active: selectedNote.liked }" aria-label="点赞" @click="toggleLike()"><svg viewBox="0 0 24 24"><path d="M20.8 4.7a5.5 5.5 0 0 0-7.8 0L12 5.8l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.4 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/></svg>{{ selectedNote.likeTotal || 0 }}</button>
              <button :class="{ active: selectedNote.collected }" aria-label="收藏" @click="toggleCollect"><svg viewBox="0 0 24 24"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9z"/></svg>{{ selectedNote.collected ? 1 : 0 }}</button>
              <button aria-label="评论"><svg viewBox="0 0 24 24"><path d="M21 11.5a8.4 8.4 0 0 1-9 8.5 9.3 9.3 0 0 1-4-.9L3 21l1.5-4.3A8.2 8.2 0 0 1 3 11.5a8.5 8.5 0 0 1 18 0Z"/></svg>{{ selectedNote.commentTotal || comments.length }}</button>
            </footer>
          </div>
        </section>
      </div>
    </Transition>
  </div>
</template>
