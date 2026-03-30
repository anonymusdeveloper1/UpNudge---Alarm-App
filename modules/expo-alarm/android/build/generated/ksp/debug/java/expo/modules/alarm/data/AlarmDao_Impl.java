package expo.modules.alarm.data;

import android.database.Cursor;
import androidx.annotation.NonNull;
import androidx.room.EntityInsertionAdapter;
import androidx.room.RoomDatabase;
import androidx.room.RoomSQLiteQuery;
import androidx.room.SharedSQLiteStatement;
import androidx.room.util.CursorUtil;
import androidx.room.util.DBUtil;
import androidx.sqlite.db.SupportSQLiteStatement;
import java.lang.Class;
import java.lang.Float;
import java.lang.Override;
import java.lang.String;
import java.lang.SuppressWarnings;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import javax.annotation.processing.Generated;

@Generated("androidx.room.RoomProcessor")
@SuppressWarnings({"unchecked", "deprecation"})
public final class AlarmDao_Impl implements AlarmDao {
  private final RoomDatabase __db;

  private final EntityInsertionAdapter<AlarmEntity> __insertionAdapterOfAlarmEntity;

  private final SharedSQLiteStatement __preparedStmtOfDeleteAlarm;

  private final SharedSQLiteStatement __preparedStmtOfSetEnabled;

  public AlarmDao_Impl(@NonNull final RoomDatabase __db) {
    this.__db = __db;
    this.__insertionAdapterOfAlarmEntity = new EntityInsertionAdapter<AlarmEntity>(__db) {
      @Override
      @NonNull
      protected String createQuery() {
        return "INSERT OR REPLACE INTO `alarms` (`alarmId`,`enabled`,`triggerAtMillis`,`repeatRule`,`soundUri`,`volume`,`snoozeSeconds`,`label`,`puzzleConfig`,`createdAtMillis`,`updatedAtMillis`) VALUES (?,?,?,?,?,?,?,?,?,?,?)";
      }

      @Override
      protected void bind(@NonNull final SupportSQLiteStatement statement,
          @NonNull final AlarmEntity entity) {
        statement.bindString(1, entity.getAlarmId());
        final int _tmp = entity.getEnabled() ? 1 : 0;
        statement.bindLong(2, _tmp);
        statement.bindLong(3, entity.getTriggerAtMillis());
        if (entity.getRepeatRule() == null) {
          statement.bindNull(4);
        } else {
          statement.bindString(4, entity.getRepeatRule());
        }
        if (entity.getSoundUri() == null) {
          statement.bindNull(5);
        } else {
          statement.bindString(5, entity.getSoundUri());
        }
        if (entity.getVolume() == null) {
          statement.bindNull(6);
        } else {
          statement.bindDouble(6, entity.getVolume());
        }
        statement.bindLong(7, entity.getSnoozeSeconds());
        if (entity.getLabel() == null) {
          statement.bindNull(8);
        } else {
          statement.bindString(8, entity.getLabel());
        }
        if (entity.getPuzzleConfig() == null) {
          statement.bindNull(9);
        } else {
          statement.bindString(9, entity.getPuzzleConfig());
        }
        statement.bindLong(10, entity.getCreatedAtMillis());
        statement.bindLong(11, entity.getUpdatedAtMillis());
      }
    };
    this.__preparedStmtOfDeleteAlarm = new SharedSQLiteStatement(__db) {
      @Override
      @NonNull
      public String createQuery() {
        final String _query = "DELETE FROM alarms WHERE alarmId = ?";
        return _query;
      }
    };
    this.__preparedStmtOfSetEnabled = new SharedSQLiteStatement(__db) {
      @Override
      @NonNull
      public String createQuery() {
        final String _query = "UPDATE alarms SET enabled = ?, updatedAtMillis = ? WHERE alarmId = ?";
        return _query;
      }
    };
  }

  @Override
  public long upsertAlarm(final AlarmEntity alarm) {
    __db.assertNotSuspendingTransaction();
    __db.beginTransaction();
    try {
      final long _result = __insertionAdapterOfAlarmEntity.insertAndReturnId(alarm);
      __db.setTransactionSuccessful();
      return _result;
    } finally {
      __db.endTransaction();
    }
  }

  @Override
  public int deleteAlarm(final String alarmId) {
    __db.assertNotSuspendingTransaction();
    final SupportSQLiteStatement _stmt = __preparedStmtOfDeleteAlarm.acquire();
    int _argIndex = 1;
    _stmt.bindString(_argIndex, alarmId);
    try {
      __db.beginTransaction();
      try {
        final int _result = _stmt.executeUpdateDelete();
        __db.setTransactionSuccessful();
        return _result;
      } finally {
        __db.endTransaction();
      }
    } finally {
      __preparedStmtOfDeleteAlarm.release(_stmt);
    }
  }

  @Override
  public int setEnabled(final String alarmId, final boolean enabled, final long updatedAtMillis) {
    __db.assertNotSuspendingTransaction();
    final SupportSQLiteStatement _stmt = __preparedStmtOfSetEnabled.acquire();
    int _argIndex = 1;
    final int _tmp = enabled ? 1 : 0;
    _stmt.bindLong(_argIndex, _tmp);
    _argIndex = 2;
    _stmt.bindLong(_argIndex, updatedAtMillis);
    _argIndex = 3;
    _stmt.bindString(_argIndex, alarmId);
    try {
      __db.beginTransaction();
      try {
        final int _result = _stmt.executeUpdateDelete();
        __db.setTransactionSuccessful();
        return _result;
      } finally {
        __db.endTransaction();
      }
    } finally {
      __preparedStmtOfSetEnabled.release(_stmt);
    }
  }

  @Override
  public AlarmEntity getAlarmById(final String alarmId) {
    final String _sql = "SELECT * FROM alarms WHERE alarmId = ? LIMIT 1";
    final RoomSQLiteQuery _statement = RoomSQLiteQuery.acquire(_sql, 1);
    int _argIndex = 1;
    _statement.bindString(_argIndex, alarmId);
    __db.assertNotSuspendingTransaction();
    final Cursor _cursor = DBUtil.query(__db, _statement, false, null);
    try {
      final int _cursorIndexOfAlarmId = CursorUtil.getColumnIndexOrThrow(_cursor, "alarmId");
      final int _cursorIndexOfEnabled = CursorUtil.getColumnIndexOrThrow(_cursor, "enabled");
      final int _cursorIndexOfTriggerAtMillis = CursorUtil.getColumnIndexOrThrow(_cursor, "triggerAtMillis");
      final int _cursorIndexOfRepeatRule = CursorUtil.getColumnIndexOrThrow(_cursor, "repeatRule");
      final int _cursorIndexOfSoundUri = CursorUtil.getColumnIndexOrThrow(_cursor, "soundUri");
      final int _cursorIndexOfVolume = CursorUtil.getColumnIndexOrThrow(_cursor, "volume");
      final int _cursorIndexOfSnoozeSeconds = CursorUtil.getColumnIndexOrThrow(_cursor, "snoozeSeconds");
      final int _cursorIndexOfLabel = CursorUtil.getColumnIndexOrThrow(_cursor, "label");
      final int _cursorIndexOfPuzzleConfig = CursorUtil.getColumnIndexOrThrow(_cursor, "puzzleConfig");
      final int _cursorIndexOfCreatedAtMillis = CursorUtil.getColumnIndexOrThrow(_cursor, "createdAtMillis");
      final int _cursorIndexOfUpdatedAtMillis = CursorUtil.getColumnIndexOrThrow(_cursor, "updatedAtMillis");
      final AlarmEntity _result;
      if (_cursor.moveToFirst()) {
        final String _tmpAlarmId;
        _tmpAlarmId = _cursor.getString(_cursorIndexOfAlarmId);
        final boolean _tmpEnabled;
        final int _tmp;
        _tmp = _cursor.getInt(_cursorIndexOfEnabled);
        _tmpEnabled = _tmp != 0;
        final long _tmpTriggerAtMillis;
        _tmpTriggerAtMillis = _cursor.getLong(_cursorIndexOfTriggerAtMillis);
        final String _tmpRepeatRule;
        if (_cursor.isNull(_cursorIndexOfRepeatRule)) {
          _tmpRepeatRule = null;
        } else {
          _tmpRepeatRule = _cursor.getString(_cursorIndexOfRepeatRule);
        }
        final String _tmpSoundUri;
        if (_cursor.isNull(_cursorIndexOfSoundUri)) {
          _tmpSoundUri = null;
        } else {
          _tmpSoundUri = _cursor.getString(_cursorIndexOfSoundUri);
        }
        final Float _tmpVolume;
        if (_cursor.isNull(_cursorIndexOfVolume)) {
          _tmpVolume = null;
        } else {
          _tmpVolume = _cursor.getFloat(_cursorIndexOfVolume);
        }
        final int _tmpSnoozeSeconds;
        _tmpSnoozeSeconds = _cursor.getInt(_cursorIndexOfSnoozeSeconds);
        final String _tmpLabel;
        if (_cursor.isNull(_cursorIndexOfLabel)) {
          _tmpLabel = null;
        } else {
          _tmpLabel = _cursor.getString(_cursorIndexOfLabel);
        }
        final String _tmpPuzzleConfig;
        if (_cursor.isNull(_cursorIndexOfPuzzleConfig)) {
          _tmpPuzzleConfig = null;
        } else {
          _tmpPuzzleConfig = _cursor.getString(_cursorIndexOfPuzzleConfig);
        }
        final long _tmpCreatedAtMillis;
        _tmpCreatedAtMillis = _cursor.getLong(_cursorIndexOfCreatedAtMillis);
        final long _tmpUpdatedAtMillis;
        _tmpUpdatedAtMillis = _cursor.getLong(_cursorIndexOfUpdatedAtMillis);
        _result = new AlarmEntity(_tmpAlarmId,_tmpEnabled,_tmpTriggerAtMillis,_tmpRepeatRule,_tmpSoundUri,_tmpVolume,_tmpSnoozeSeconds,_tmpLabel,_tmpPuzzleConfig,_tmpCreatedAtMillis,_tmpUpdatedAtMillis);
      } else {
        _result = null;
      }
      return _result;
    } finally {
      _cursor.close();
      _statement.release();
    }
  }

  @Override
  public List<AlarmEntity> getAllAlarmsSorted() {
    final String _sql = "SELECT * FROM alarms ORDER BY triggerAtMillis ASC";
    final RoomSQLiteQuery _statement = RoomSQLiteQuery.acquire(_sql, 0);
    __db.assertNotSuspendingTransaction();
    final Cursor _cursor = DBUtil.query(__db, _statement, false, null);
    try {
      final int _cursorIndexOfAlarmId = CursorUtil.getColumnIndexOrThrow(_cursor, "alarmId");
      final int _cursorIndexOfEnabled = CursorUtil.getColumnIndexOrThrow(_cursor, "enabled");
      final int _cursorIndexOfTriggerAtMillis = CursorUtil.getColumnIndexOrThrow(_cursor, "triggerAtMillis");
      final int _cursorIndexOfRepeatRule = CursorUtil.getColumnIndexOrThrow(_cursor, "repeatRule");
      final int _cursorIndexOfSoundUri = CursorUtil.getColumnIndexOrThrow(_cursor, "soundUri");
      final int _cursorIndexOfVolume = CursorUtil.getColumnIndexOrThrow(_cursor, "volume");
      final int _cursorIndexOfSnoozeSeconds = CursorUtil.getColumnIndexOrThrow(_cursor, "snoozeSeconds");
      final int _cursorIndexOfLabel = CursorUtil.getColumnIndexOrThrow(_cursor, "label");
      final int _cursorIndexOfPuzzleConfig = CursorUtil.getColumnIndexOrThrow(_cursor, "puzzleConfig");
      final int _cursorIndexOfCreatedAtMillis = CursorUtil.getColumnIndexOrThrow(_cursor, "createdAtMillis");
      final int _cursorIndexOfUpdatedAtMillis = CursorUtil.getColumnIndexOrThrow(_cursor, "updatedAtMillis");
      final List<AlarmEntity> _result = new ArrayList<AlarmEntity>(_cursor.getCount());
      while (_cursor.moveToNext()) {
        final AlarmEntity _item;
        final String _tmpAlarmId;
        _tmpAlarmId = _cursor.getString(_cursorIndexOfAlarmId);
        final boolean _tmpEnabled;
        final int _tmp;
        _tmp = _cursor.getInt(_cursorIndexOfEnabled);
        _tmpEnabled = _tmp != 0;
        final long _tmpTriggerAtMillis;
        _tmpTriggerAtMillis = _cursor.getLong(_cursorIndexOfTriggerAtMillis);
        final String _tmpRepeatRule;
        if (_cursor.isNull(_cursorIndexOfRepeatRule)) {
          _tmpRepeatRule = null;
        } else {
          _tmpRepeatRule = _cursor.getString(_cursorIndexOfRepeatRule);
        }
        final String _tmpSoundUri;
        if (_cursor.isNull(_cursorIndexOfSoundUri)) {
          _tmpSoundUri = null;
        } else {
          _tmpSoundUri = _cursor.getString(_cursorIndexOfSoundUri);
        }
        final Float _tmpVolume;
        if (_cursor.isNull(_cursorIndexOfVolume)) {
          _tmpVolume = null;
        } else {
          _tmpVolume = _cursor.getFloat(_cursorIndexOfVolume);
        }
        final int _tmpSnoozeSeconds;
        _tmpSnoozeSeconds = _cursor.getInt(_cursorIndexOfSnoozeSeconds);
        final String _tmpLabel;
        if (_cursor.isNull(_cursorIndexOfLabel)) {
          _tmpLabel = null;
        } else {
          _tmpLabel = _cursor.getString(_cursorIndexOfLabel);
        }
        final String _tmpPuzzleConfig;
        if (_cursor.isNull(_cursorIndexOfPuzzleConfig)) {
          _tmpPuzzleConfig = null;
        } else {
          _tmpPuzzleConfig = _cursor.getString(_cursorIndexOfPuzzleConfig);
        }
        final long _tmpCreatedAtMillis;
        _tmpCreatedAtMillis = _cursor.getLong(_cursorIndexOfCreatedAtMillis);
        final long _tmpUpdatedAtMillis;
        _tmpUpdatedAtMillis = _cursor.getLong(_cursorIndexOfUpdatedAtMillis);
        _item = new AlarmEntity(_tmpAlarmId,_tmpEnabled,_tmpTriggerAtMillis,_tmpRepeatRule,_tmpSoundUri,_tmpVolume,_tmpSnoozeSeconds,_tmpLabel,_tmpPuzzleConfig,_tmpCreatedAtMillis,_tmpUpdatedAtMillis);
        _result.add(_item);
      }
      return _result;
    } finally {
      _cursor.close();
      _statement.release();
    }
  }

  @Override
  public List<AlarmEntity> getEnabledAlarms() {
    final String _sql = "SELECT * FROM alarms WHERE enabled = 1 ORDER BY triggerAtMillis ASC";
    final RoomSQLiteQuery _statement = RoomSQLiteQuery.acquire(_sql, 0);
    __db.assertNotSuspendingTransaction();
    final Cursor _cursor = DBUtil.query(__db, _statement, false, null);
    try {
      final int _cursorIndexOfAlarmId = CursorUtil.getColumnIndexOrThrow(_cursor, "alarmId");
      final int _cursorIndexOfEnabled = CursorUtil.getColumnIndexOrThrow(_cursor, "enabled");
      final int _cursorIndexOfTriggerAtMillis = CursorUtil.getColumnIndexOrThrow(_cursor, "triggerAtMillis");
      final int _cursorIndexOfRepeatRule = CursorUtil.getColumnIndexOrThrow(_cursor, "repeatRule");
      final int _cursorIndexOfSoundUri = CursorUtil.getColumnIndexOrThrow(_cursor, "soundUri");
      final int _cursorIndexOfVolume = CursorUtil.getColumnIndexOrThrow(_cursor, "volume");
      final int _cursorIndexOfSnoozeSeconds = CursorUtil.getColumnIndexOrThrow(_cursor, "snoozeSeconds");
      final int _cursorIndexOfLabel = CursorUtil.getColumnIndexOrThrow(_cursor, "label");
      final int _cursorIndexOfPuzzleConfig = CursorUtil.getColumnIndexOrThrow(_cursor, "puzzleConfig");
      final int _cursorIndexOfCreatedAtMillis = CursorUtil.getColumnIndexOrThrow(_cursor, "createdAtMillis");
      final int _cursorIndexOfUpdatedAtMillis = CursorUtil.getColumnIndexOrThrow(_cursor, "updatedAtMillis");
      final List<AlarmEntity> _result = new ArrayList<AlarmEntity>(_cursor.getCount());
      while (_cursor.moveToNext()) {
        final AlarmEntity _item;
        final String _tmpAlarmId;
        _tmpAlarmId = _cursor.getString(_cursorIndexOfAlarmId);
        final boolean _tmpEnabled;
        final int _tmp;
        _tmp = _cursor.getInt(_cursorIndexOfEnabled);
        _tmpEnabled = _tmp != 0;
        final long _tmpTriggerAtMillis;
        _tmpTriggerAtMillis = _cursor.getLong(_cursorIndexOfTriggerAtMillis);
        final String _tmpRepeatRule;
        if (_cursor.isNull(_cursorIndexOfRepeatRule)) {
          _tmpRepeatRule = null;
        } else {
          _tmpRepeatRule = _cursor.getString(_cursorIndexOfRepeatRule);
        }
        final String _tmpSoundUri;
        if (_cursor.isNull(_cursorIndexOfSoundUri)) {
          _tmpSoundUri = null;
        } else {
          _tmpSoundUri = _cursor.getString(_cursorIndexOfSoundUri);
        }
        final Float _tmpVolume;
        if (_cursor.isNull(_cursorIndexOfVolume)) {
          _tmpVolume = null;
        } else {
          _tmpVolume = _cursor.getFloat(_cursorIndexOfVolume);
        }
        final int _tmpSnoozeSeconds;
        _tmpSnoozeSeconds = _cursor.getInt(_cursorIndexOfSnoozeSeconds);
        final String _tmpLabel;
        if (_cursor.isNull(_cursorIndexOfLabel)) {
          _tmpLabel = null;
        } else {
          _tmpLabel = _cursor.getString(_cursorIndexOfLabel);
        }
        final String _tmpPuzzleConfig;
        if (_cursor.isNull(_cursorIndexOfPuzzleConfig)) {
          _tmpPuzzleConfig = null;
        } else {
          _tmpPuzzleConfig = _cursor.getString(_cursorIndexOfPuzzleConfig);
        }
        final long _tmpCreatedAtMillis;
        _tmpCreatedAtMillis = _cursor.getLong(_cursorIndexOfCreatedAtMillis);
        final long _tmpUpdatedAtMillis;
        _tmpUpdatedAtMillis = _cursor.getLong(_cursorIndexOfUpdatedAtMillis);
        _item = new AlarmEntity(_tmpAlarmId,_tmpEnabled,_tmpTriggerAtMillis,_tmpRepeatRule,_tmpSoundUri,_tmpVolume,_tmpSnoozeSeconds,_tmpLabel,_tmpPuzzleConfig,_tmpCreatedAtMillis,_tmpUpdatedAtMillis);
        _result.add(_item);
      }
      return _result;
    } finally {
      _cursor.close();
      _statement.release();
    }
  }

  @NonNull
  public static List<Class<?>> getRequiredConverters() {
    return Collections.emptyList();
  }
}
