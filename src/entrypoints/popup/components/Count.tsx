import { useShallow } from "zustand/shallow";
import { usePopupStore } from "../store";

export default function Count() {
  const [comment, video] = usePopupStore(
    useShallow((state) => [state.log?.comment, state.log?.video]),
  );

  return (
    <>
      <div className="info-container">
        {[
          {
            name: "ブロックしたコメント",
            value: createPercentage(
              comment?.count.blocked,
              comment?.count.loaded,
            ),
          },
          {
            name: "ブロックした動画",
            value: createPercentage(video?.count.blocked, video?.count.loaded),
          },
        ].map(({ name, value }) => (
          <div className="info" key={name}>
            {`${name}: `}
            <span className="info-value">{value}</span>
          </div>
        ))}
      </div>
      {(() => {
        const config = [
          { name: "有効化したルール", value: comment?.count.enabled },
          { name: "無効化したルール", value: comment?.count.disabled },
          { name: "除去した値", value: comment?.count.removed },
        ].filter(({ value }) => value !== undefined && value > 0);

        // 不必要にcontainerをレンダリングしないようにする
        if (config.length === 0) return null;

        return (
          <div className="info-container">
            {config.map(({ name, value }) => (
              <div className="info" key={name}>
                {`${name}: `}
                <span className="info-value">{value}</span>
              </div>
            ))}
          </div>
        );
      })()}
    </>
  );
}

function createPercentage(blocked = 0, loaded = 0) {
  return `${blocked}/${loaded} (${loaded === 0 ? 0 : Math.floor((blocked / loaded) * 100)}%)`;
}
