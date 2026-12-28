<script lang="ts">
  import CommentCard from "../../../lib/components/CommentCard.svelte";
  import Timeline from "../../../lib/components/Timeline.svelte";
  import TimelineItem from "../../../lib/components/TimelineItem.svelte";
</script>

<Timeline ariaLabel="Pull request activity">
  <TimelineItem tone="info">
    <CommentCard typeLabel="comment" tone="info" author="marius" time="3h ago" bodyGap="none">
      Looks good to me.
    </CommentCard>
  </TimelineItem>
  <TimelineItem tone="merged">
    <CommentCard typeLabel="merged" tone="merged" author="ada" time="1h ago" />
  </TimelineItem>
</Timeline>
