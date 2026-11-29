import type {Part} from './lessons.ts';

type Copy = [zh: string, en: string];

export interface LessonLab {
  question: Copy;
  setup: Copy;
  controls: [Part, Copy][];
  steps: Copy[];
  criteria: [Copy, Copy][];
  note: Copy;
  submission: Copy;
  hardware?: Copy;
}

export const lessonLabs: Record<string, LessonLab | undefined> = {
  speed: {
    question: [
      '同一台电机遇到负载，哪种控制方式能把转速拉回 90 RPM？',
      'Which control mode brings the same motor back to 90 RPM under load?'
    ],
    setup: [
      '先确认正转时实测转速为正。每轮重新运行，将负载设为 0%、目标设为 90 RPM、CPR 设为 360。闭环使用 Kp = 1.2、Ki = 3。空载运行约 8 秒，记录实测转速和 PWM。',
      'Check that forward motion gives positive measured RPM. Start each trial from a fresh run with 0% load, a 90 RPM target and 360 counts per revolution. Use Kp = 1.2 and Ki = 3 for PI. Run for about 8 seconds and record the no-load RPM and PWM.'
    ],
    controls: [
      ['driver', ['控制参数', 'Control settings']],
      ['motor', ['电机负载与 CPR', 'Motor load and CPR']]
    ],
    steps: [
      ['开环，负载从 0% 加到 30%。', 'Open loop: increase load from 0% to 30%.'],
      ['PI 闭环，负载从 0% 加到 30%。', 'PI control: increase load from 0% to 30%.'],
      ['PI 闭环，负载从 0% 加到 80%。', 'PI control: increase load from 0% to 80%.']
    ],
    criteria: [
      [
        ['开环 · 30% 负载', 'Open loop · 30% load'],
        ['实测 68–76 RPM，PWM 保持 128。', 'Measured speed is 68–76 RPM and PWM stays at 128.']
      ],
      [
        ['PI · 30% 负载', 'PI · 30% load'],
        ['实测持续在 85–95 RPM，PWM 高于加负载前。', 'Measured speed stays within 85–95 RPM and PWM is higher than before the load change.']
      ],
      [
        ['PI · 80% 负载', 'PI · 80% load'],
        ['实测 75–84 RPM，PWM 在 245–255，已接近驱动上限。', 'Measured speed is 75–84 RPM and PWM is near its limit at 245–255.']
      ]
    ],
    note: [
      '每轮先预测转速和 PWM 的变化。加负载后继续运行 8 秒，用曲线和串口记录最后 2 秒的读数。',
      'Predict how RPM and PWM will change. Keep running for 8 seconds after changing the load, then record the final 2 seconds using the plot and serial monitor.'
    ],
    submission: [
      '交三行实验记录和一张闭环曲线截图。每行写控制方式、负载、变化前后的实测转速和 PWM、结论。三组读数均达标，并能用第三轮的 PWM 读数解释为何继续加 Ki 也到不了 90 RPM，即可标记通过。',
      'Submit three rows of observations and a screenshot of the PI plot. Record control mode, load, RPM and PWM before and after the change, and your conclusion. Mark the lab as passed when all three trials meet the criteria and you can use the third trial’s PWM to explain why more Ki will not reach 90 RPM.'
    ]
  },
  robot: {
    question: [
      '小车为什么停止驱动？用读数区分三种停车原因，并验证恢复条件。',
      'Why did the robot stop driving? Use its readings to distinguish three causes and verify how it resumes.'
    ],
    setup: [
      '先停止旧运行。上位机设为已连接，选 TWIST，v = 0.15 m/s、ω = 0。障碍距离设 25 cm，使用正常回波和 20 cm 停车阈值。车轮半径 0.0325 m、轮距 0.145 m、CPR 360，Kp = 1.2、Ki = 3，负载 20%。',
      'Stop any previous run. Set the UART console to Connected and select TWIST with v = 0.15 m/s and ω = 0. Set the obstacle at 25 cm, a valid echo and a 20 cm stopping threshold. Use a 0.0325 m wheel radius, 0.145 m track, 360 CPR, Kp = 1.2, Ki = 3 and 20% load.'
    ],
    controls: [
      ['computer', ['UART 上位机', 'UART console']],
      ['obstacle', ['障碍物距离', 'Obstacle distance']],
      ['ranger', ['回波与阈值', 'Echo and threshold']],
      ['chassis', ['车轮与负载', 'Wheels and load']],
      ['driver', ['控制参数', 'Control settings']]
    ],
    steps: [
      ['运行但先不发送，记录启动状态。然后点「发送一次」，对照 RX、目标和实测轮速。', 'Run without sending and record the startup state. Select Send once, then compare RX, target RPM and measured RPM.'],
      ['保持距离和回波状态，停止发送，观察最后一条有效指令何时过期。', 'Leave the obstacle and echo as they are and stop sending. Observe when the last valid command expires.'],
      ['用正常回波把距离设为恰好 20 cm，再发送。把距离改回 25 cm，观察后再发送新指令。', 'With a valid echo, set the distance to exactly 20 cm and send again. Return to 25 cm, observe the robot, then send a fresh command.'],
      ['把距离设为 70 cm，切换到「没有回波」后再发送。恢复正常回波，观察后再发送新指令。', 'Set the distance to 70 cm, select No echo and send again. Restore the echo, observe the robot, then send a fresh command.']
    ],
    criteria: [
      [
        ['启动等待', 'Startup'],
        ['等待指令，RX = 0，左右目标轮速和 PWM 都为 0。', 'The robot waits for a command. RX is 0 and both target RPM and PWM are 0.']
      ],
      [
        ['25 cm 处正常前进（DRIVE）', 'Normal drive at 25 cm (DRIVE)'],
        ['发送一次后 RX 增加 1，左右目标都在 43–45 RPM，随后实测轮速为正。', 'One send increments RX by 1. Both targets are 43–45 RPM and measured wheel speeds become positive.']
      ],
      [
        ['指令超时（TIMEOUT）', 'Command expires (TIMEOUT)'],
        ['最后一条有效指令满 1,000 ms 时，左右目标和 PWM 均归零。串口约每 0.5 秒显示一次状态。', 'Both targets and PWM go to zero 1,000 ms after the last valid command. Serial status is logged about every 0.5 seconds.']
      ],
      [
        ['恰好 20 cm（BLOCKED）', 'Exactly 20 cm (BLOCKED)'],
        ['RX 增加 1，左右目标和 PWM 仍为 0。移到 25 cm 后仍保持零驱动，收到新指令才恢复。', 'RX increments by 1 and both targets and PWM stay at zero. At 25 cm the drive stays off until a fresh command arrives.']
      ],
      [
        ['没有回波（RANGE_TIMEOUT）', 'No echo (RANGE_TIMEOUT)'],
        ['RX 增加 1，测距无效，左右目标和 PWM 为 0。恢复回波后，收到新指令才恢复驱动。', 'RX increments by 1, the range is invalid, and both targets and PWM are zero. Restoring the echo requires a fresh command before driving again.']
      ]
    ],
    note: [
      '停车时先确认目标和 PWM 清零，再看实测轮速因惯性逐步衰减。读数和串口组合起来看，能判断是指令过期、障碍过近，还是测距无效。',
      'On a stop, check that both targets and PWM go to zero, then observe the measured speed decay as the wheels coast. Use the live readings and serial log to identify an expired command, a close obstacle or invalid ranging.'
    ],
    submission: [
      '任选一种停车情况作盲测，题面只给「小车停止驱动」。记录最近一次有效接收、距离或回波状态、停车原因、验证动作和恢复结果。五项读数均达标，且能用证据解释为什么解除障碍后要发新指令，即可标记通过。',
      'For a blind test, choose one stopping condition and give the learner only the symptom “the robot stopped driving.” Record the last valid receive, distance or echo state, stop cause, test action and recovery result. Pass all five checks and use evidence to explain why removing the obstacle requires a fresh command.'
    ],
    hardware: [
      '沿地面 1 米标线直行三次，用尺量车身中心的横向偏差，与串口 POSE Y 对照。目标为每次偏差小于 5 cm，记录轮径、轮距和 CPR。',
      'Drive along a 1 m line three times. Measure the lateral offset of the chassis with a ruler and compare it with serial POSE Y. Aim for less than 5 cm each time, and record wheel diameter, track and CPR.'
    ]
  }
};
