// JunyoungJung · 2026-12-15
package org.tutoratlas.lesson

import android.app.Activity
import android.os.Bundle
import android.view.View
import android.view.inputmethod.InputMethodManager
import android.widget.Button
import android.widget.EditText
import android.widget.TextView
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Job
import kotlinx.coroutines.MainScope
import kotlinx.coroutines.cancel
import kotlinx.coroutines.ensureActive
import kotlinx.coroutines.launch

private const val EXAMPLE = "방금 그 과정을 교재와 함께 설명해 줘."

class MainActivity : Activity() {
    private val scope = MainScope()
    private var connection: Job? = null
    private var client: TutorClient? = null
    private var turn: Turn? = null
    private var offline = false
    private val question by lazy { findViewById<EditText>(R.id.question) }

    @Suppress("DEPRECATION")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.lesson)
        turn = savedInstanceState?.getSerializable("turn") as? Turn
        question.setText(turn?.question ?: EXAMPLE)
        findViewById<Button>(R.id.lesson).setOnClickListener { question.setText(EXAMPLE) }
        findViewById<Button>(R.id.hello).setOnClickListener { question.setText("안녕") }
        findViewById<Button>(R.id.send).setOnClickListener {
            val text = question.text.toString().trim()
            if (text.isEmpty()) {
                question.error = "질문을 적어 주세요."
                return@setOnClickListener
            }
            getSystemService(InputMethodManager::class.java).hideSoftInputFromWindow(question.windowToken, 0)
            question.clearFocus()
            turn = Turn(System.currentTimeMillis(), text)
            connect()
        }
        findViewById<Button>(R.id.cut).setOnClickListener {
            detach()
            offline = true
            render()
        }
        findViewById<Button>(R.id.retry).setOnClickListener { connect() }
        findViewById<Button>(R.id.stop).setOnClickListener {
            turn?.stop()
            connect()
        }
    }

    override fun onSaveInstanceState(outState: Bundle) {
        outState.putSerializable("turn", turn)
        super.onSaveInstanceState(outState)
    }

    override fun onStart() {
        super.onStart()
        connect()
    }

    // 홈으로 이동할 때 구독만 놓는다. 사용자가 명시적으로 중지할 때만 /cancel을 보낸다.
    override fun onStop() {
        detach()
        super.onStop()
    }

    override fun onDestroy() {
        scope.cancel()
        super.onDestroy()
    }

    private fun detach() {
        connection?.cancel()
        client?.disconnect()
    }

    private fun connect() {
        detach()
        offline = false
        render()
        val active = turn ?: return
        if (active.phase == Phase.COMPLETE || active.phase == Phase.CANCELLED) return
        val next = TutorClient()
        client = next
        connection = scope.launch {
            try {
                next.deliver(active, ::render)
            } catch (cancelled: CancellationException) {
                throw cancelled
            } catch (failure: Exception) {
                ensureActive()
                offline = true
                render()
            }
        }
    }

    private fun render() {
        val active = turn
        val phase = active?.phase
        val ready = phase == null || phase == Phase.COMPLETE || phase == Phase.CANCELLED
        question.isEnabled = ready
        fun show(id: Int, visible: Boolean) {
            findViewById<View>(id).visibility = if (visible) View.VISIBLE else View.GONE
        }
        show(R.id.send, ready)
        show(R.id.hello, ready)
        show(R.id.lesson, ready)
        show(R.id.stop, phase == Phase.STREAMING)
        show(R.id.cut, phase == Phase.STREAMING && !offline)
        show(R.id.retry, offline)
        findViewById<Button>(R.id.retry).text = when (phase) {
            Phase.CANCELLING -> "취소 다시 요청"
            Phase.COMPLETING -> "완료 다시 확인"
            else -> "같은 질문 이어 받기"
        }
        findViewById<TextView>(R.id.status).text = when (phase) {
            null -> "수업 도우미"
            Phase.STREAMING -> if (offline) "연결 끊김 · 완료 대기" else active.status
            Phase.COMPLETING -> if (offline) "서버 완료 미확인" else "서버 완료 확인 중"
            Phase.COMPLETE -> "답변 완료"
            Phase.CANCELLING -> if (offline) "표시 중지 · 서버 취소 미확인" else "표시 중지 · 서버 확인 대기"
            Phase.CANCELLED -> "표시 중지 · 서버 취소 확인"
        }
        findViewById<TextView>(R.id.answer).text = when {
            active == null -> "예시 질문을 보내 보세요. 강의 자막과 교재에서 찾은 단서로 함께 답을 만들어 봐요."
            active.answer.isNotEmpty() -> active.answer
            phase == Phase.CANCELLED || phase == Phase.CANCELLING -> "표시한 답변이 없어요."
            else -> "첫 문장을 기다리고 있어요."
        }
        val cited = phase == Phase.COMPLETE && active.sources.isNotBlank()
        show(R.id.sources, cited)
        if (cited) findViewById<TextView>(R.id.sources).text = "출처   ·   교재 ${active?.sources}"
        show(R.id.trace, active != null)
        if (active != null) {
            findViewById<TextView>(R.id.trace).text = "턴 ${active.id}   /   마지막 순번 ${active.seq}"
        }
    }
}
