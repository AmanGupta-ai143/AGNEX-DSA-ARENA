/**
 * Decorative-but-real example shown in the hero: a classic two-pointer
 * solution in Python, styled like an editor. Static content only.
 */
function HeroCodePanel() {
  return (
    <figure className="code-panel" aria-label="Example two-pointer solution in Python">
      <div className="code-panel__bar">
        <span className="code-panel__file">pair_sum.py</span>
        <span className="code-panel__status">Solved</span>
      </div>

      <pre className="code-panel__body">
        <code>
          <span className="code-line">
            <span className="code-text">
              <span className="tok-kw">def</span> <span className="tok-fn">pair_sum</span>(nums, target):
            </span>
          </span>
          <span className="code-line">
            <span className="code-text indent-1 tok-comment"># sorted array, two pointers</span>
          </span>
          <span className="code-line">
            <span className="code-text indent-1">
              l, r = <span className="tok-num">0</span>, <span className="tok-fn">len</span>(nums) - <span className="tok-num">1</span>
            </span>
          </span>
          <span className="code-line">
            <span className="code-text indent-1">
              <span className="tok-kw">while</span> l &lt; r:
            </span>
          </span>
          <span className="code-line">
            <span className="code-text indent-2">s = nums[l] + nums[r]</span>
          </span>
          <span className="code-line">
            <span className="code-text indent-2">
              <span className="tok-kw">if</span> s == target:
            </span>
          </span>
          <span className="code-line">
            <span className="code-text indent-3">
              <span className="tok-kw">return</span> [l, r]
            </span>
          </span>
          <span className="code-line">
            <span className="code-text indent-2">
              <span className="tok-kw">elif</span> s &lt; target:
            </span>
          </span>
          <span className="code-line">
            <span className="code-text indent-3">
              l += <span className="tok-num">1</span>
            </span>
          </span>
          <span className="code-line">
            <span className="code-text indent-2">
              <span className="tok-kw">else</span>:
            </span>
          </span>
          <span className="code-line">
            <span className="code-text indent-3">
              r -= <span className="tok-num">1</span>
            </span>
          </span>
          <span className="code-line">
            <span className="code-text indent-1">
              <span className="tok-kw">return</span> []
              <span className="code-cursor" aria-hidden="true" />
            </span>
          </span>
        </code>
      </pre>

      <dl className="code-panel__stats">
        <div>
          <dt>Pattern</dt>
          <dd>Two pointers</dd>
        </div>
        <div>
          <dt>Time</dt>
          <dd>O(n)</dd>
        </div>
        <div>
          <dt>Space</dt>
          <dd>O(1)</dd>
        </div>
      </dl>
    </figure>
  )
}

export default HeroCodePanel
